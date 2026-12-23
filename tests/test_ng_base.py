"""Source rework, step 1: NG client, cache, models, input derivation, data check, detection, NG provider, token guard.

Only invented data: hosts from 192.0.2.0/24 (TEST-NET-1), fake ids, fake tokens. HTTP is a small fake session.
"""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
import re
import traceback
from types import SimpleNamespace

import aiohttp
import pytest

from custom_components.harmony_deck import detect
from custom_components.harmony_deck.ng import (
    NgAuthError,
    NgCache,
    NgClient,
    NgConnectionError,
    NgRefusedError,
    NgResponseError,
    NgTimeoutError,
    Secret,
    activity_inputs,
    activity_members,
    data_matches,
    input_of_command,
    inputs_of_activity,
    match_report,
    normalize_host,
)
from custom_components.harmony_deck.ng.models import NgData, parse_activities, parse_health, parse_inventory
from custom_components.harmony_deck.providers import Capabilities, HarmonyProvider, HubInfo, HubProvider
from custom_components.harmony_deck.providers.ng import NgProvider, async_ng_enrichment, build_enrichment

PACKAGE = Path(__file__).parents[1] / "custom_components" / "harmony_deck"

HOST_A = "192.0.2.10"
HOST_B = "192.0.2.20"
TOKEN = "pat_TESTTOKEN123"

HEALTH_NG = {"status": "ok", "service": "hub_daemon", "version": "9.9.9", "min_app_version": "1.0"}

ACTIVITIES_A = {
    "currentId": "100",
    "state": 2,
    "activities": [
        {
            "id": "100", "name": "Watch TV", "type": "watch", "deviceIds": ["1", "2"],
            "startSequence": [
                {"type": "Command", "deviceId": "1", "command": "PowerOn"},
                {"type": "Delay", "delay": 1500},
                {"type": "Command", "deviceId": "1", "command": "InputHdmi1"},
                {"type": "Command", "deviceId": "2", "command": "InputSat"},
                {"type": "Command", "deviceId": "2", "command": "InputNext"},
            ],
        },
        {
            "id": "101", "name": "Play Game", "deviceIds": ["1", "3"],
            "startSequence": [
                {"type": "Delay", "delay": 500},
                {"type": "Command", "deviceId": "1", "command": "InputHdmi2"},
                {"type": "Command", "deviceId": "3", "command": "PowerToggle"},
            ],
        },
        {"id": "102", "name": "Listen Music", "deviceIds": ["2"], "startSequence": []},
    ],
}
INVENTORY_A = {
    "devices": [
        {"id": "1", "name": "TV", "manufacturer": "ExampleCo", "model": "T-1", "type": "Television", "commands": [{"name": "PowerOn"}, {"name": "InputHdmi1"}]},
        {"id": "2", "name": "Receiver", "manufacturer": "ExampleCo", "type": "AudioVideoReceiver", "commands": ["VolumeUp", "VolumeDown"]},
        {"id": "3", "name": "Console", "commands": []},
    ]
}
ACTIVITIES_B = {
    "currentId": None,
    "activities": [
        {"id": "900", "name": "Movie Night", "deviceIds": ["7"], "startSequence": [{"type": "Command", "deviceId": "7", "command": "InputHdmi3"}]},
        {"id": "901", "name": "Radio", "deviceIds": ["8"], "startSequence": []},
        {"id": "902", "name": "Watch TV", "deviceIds": ["7"], "startSequence": []},
    ],
}
INVENTORY_B = {"devices": [{"id": "7", "name": "Projector"}, {"id": "8", "name": "Tuner"}]}

HUB_A_ACTIVITIES = ["PowerOff", "Watch TV", "Play Game", "Listen Music"]
HUB_A_DEVICES = ["TV", "Receiver", "Console"]


# --- fake HTTP -------------------------------------------------------------------------------------------------------

class _Response:
    def __init__(self, status: int, body: bytes) -> None:
        self.status = status
        self._body = body

    async def read(self) -> bytes:
        return self._body


class _Request:
    def __init__(self, session: "FakeSession", url: str, headers: dict[str, str]) -> None:
        self.session, self.url, self.headers = session, url, headers

    async def __aenter__(self) -> _Response:
        s = self.session
        s.active += 1
        s.max_active = max(s.max_active, s.active)
        try:
            if s.gate is not None:
                await s.gate.wait()
            await asyncio.sleep(0)
            route = s.routes.get(self.url)
            if callable(route):
                route = route(self.headers)
            if route is None:
                raise ConnectionRefusedError(111, "refused")
            if isinstance(route, BaseException):
                raise route
            status, payload = route
            body = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
            return _Response(status, body)
        finally:
            s.active -= 1

    async def __aexit__(self, *exc) -> None:
        return None


class FakeSession:
    """Answers per full URL: (status, json or bytes), an exception, a callable(headers), or refused if unknown."""

    def __init__(self, routes: dict[str, object] | None = None) -> None:
        self.routes = dict(routes or {})
        self.calls: list[tuple[str, dict[str, str]]] = []
        self.active = 0
        self.max_active = 0
        self.gate: asyncio.Event | None = None

    def get(self, url, *, headers=None, timeout=None, allow_redirects=True):
        assert allow_redirects is False, "the token must never follow a redirect"
        assert isinstance(timeout, aiohttp.ClientTimeout) and timeout.total and timeout.total <= 10
        self.calls.append((url, dict(headers or {})))
        return _Request(self, url, dict(headers or {}))

    def urls(self) -> list[str]:
        return [u for u, _ in self.calls]


def url(host: str, path: str) -> str:
    return f"http://{host}:8089{path}"


def ng_hub(host: str, activities=ACTIVITIES_A, inventory=INVENTORY_A, *, login: bool = False, token: str = TOKEN) -> dict:
    def guarded(payload):
        def answer(headers):
            if not login:
                return 200, payload
            return (200, payload) if headers.get("Authorization") == f"Bearer {token}" else (401, {"error": "unauthorized"})
        return answer

    return {url(host, "/health"): (200, HEALTH_NG), url(host, "/api/activities"): guarded(activities), url(host, "/api/inventory"): guarded(inventory)}


class Clock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


# --- models ----------------------------------------------------------------------------------------------------------

def test_parse_health():
    assert parse_health(HEALTH_NG).is_ng and parse_health(HEALTH_NG).version == "9.9.9"
    assert not parse_health({"service": "other"}).is_ng
    assert not parse_health(None).is_ng and not parse_health([1]).is_ng


def test_parse_activities_and_inventory():
    acts = parse_activities(ACTIVITIES_A)
    assert [a.name for a in acts.activities] == ["Watch TV", "Play Game", "Listen Music"]
    assert acts.current_id == "100" and acts.current_name == "Watch TV" and acts.state == 2
    first = acts.activities[0]
    assert first.device_ids == ("1", "2") and [s.kind for s in first.start_sequence] == ["command", "delay", "command", "command", "command"]
    assert parse_activities(ACTIVITIES_A["activities"]).current_id is None          # a bare list works too
    assert parse_activities({"activities": [{"id": 5}, "x", {"id": 6, "name": "Six", "deviceIds": [7, None]}]}).activities[0].device_ids == ("7",)
    devices = parse_inventory(INVENTORY_A)
    assert [d.name for d in devices] == ["TV", "Receiver", "Console"]
    assert devices[0].commands == ("PowerOn", "InputHdmi1") and devices[1].commands == ("VolumeUp", "VolumeDown")
    assert parse_inventory(INVENTORY_A["devices"]) == devices and parse_inventory("junk") == ()


# --- inputs ----------------------------------------------------------------------------------------------------------

@pytest.mark.parametrize(("command", "expected"), [
    ("InputHdmi1", "Hdmi1"), ("Input HDMI 2", "HDMI 2"), ("input_av", "av"), ("InputSat", "Sat"),
    ("Input", None), ("InputNext", None), ("InputToggle", None), ("InputSelect", None),
    ("PowerOn", None), ("VolumeUp", None), ("", None), (None, None), (5, None),
])
def test_input_of_command(command, expected):
    assert input_of_command(command) == expected


def test_inputs_per_activity_skip_delays_and_other_commands():
    data = NgData(parse_activities(ACTIVITIES_A), parse_inventory(INVENTORY_A))
    watch, game, music = data.activities.activities
    assert inputs_of_activity(watch) == {"1": "Hdmi1", "2": "Sat"}      # Delay, PowerOn and InputNext skipped
    assert inputs_of_activity(game) == {"1": "Hdmi2"}                   # PowerToggle is no input
    assert inputs_of_activity(music) == {}
    assert activity_inputs(data) == {"Watch TV": {"TV": "Hdmi1", "Receiver": "Sat"}, "Play Game": {"TV": "Hdmi2"}, "Listen Music": {}}
    assert activity_members(data) == {"Watch TV": ["TV", "Receiver"], "Play Game": ["TV", "Console"], "Listen Music": ["Receiver"]}


def test_last_input_wins_and_unknown_device_keeps_id():
    raw = {"activities": [{"id": "1", "name": "X", "deviceIds": [], "startSequence": [
        {"type": "Command", "deviceId": "50", "command": "InputHdmi1"},
        {"type": "delay"},
        {"type": "Command", "deviceId": "50", "command": "InputHdmi4"},
        {"type": "Command", "command": "InputHdmi2"},                    # no device: skipped
        {"type": "Macro", "deviceId": "50", "command": "InputAux"},      # not a command step
    ]}]}
    data = NgData(parse_activities(raw), ())
    assert activity_inputs(data) == {"X": {"50": "Hdmi4"}}
    assert activity_members(data) == {"X": ["50"]}


# --- data check ------------------------------------------------------------------------------------------------------

def _data(acts, inv) -> NgData:
    return NgData(parse_activities(acts), parse_inventory(inv))


def test_data_matches_accepts_own_hub():
    data = _data(ACTIVITIES_A, INVENTORY_A)
    assert data_matches(data, HUB_A_ACTIVITIES)
    assert data_matches(data, ["watch  tv", "PLAY GAME", "Listen Music"], HUB_A_DEVICES)   # case and spaces ignored
    assert data_matches(data, ["Watch TV", "Play Game", "Listen Music", "New One"])         # 3 of 4 = 75 %


def test_data_matches_rejects_swapped_hosts():
    a, b = _data(ACTIVITIES_A, INVENTORY_A), _data(ACTIVITIES_B, INVENTORY_B)
    hub_b_activities = ["PowerOff", "Movie Night", "Radio", "Watch TV"]
    # the addresses of hub A and hub B were swapped: each hub gets the other's data
    assert not data_matches(b, HUB_A_ACTIVITIES)            # only "Watch TV" in common: 1 of 3
    assert not data_matches(a, hub_b_activities)
    assert match_report(b, HUB_A_ACTIVITIES).reason == "activities"
    assert data_matches(b, hub_b_activities)


def test_data_matches_rejects_unresolved_ids_device_names_and_empty():
    broken = {"activities": [{**ACTIVITIES_A["activities"][0], "deviceIds": ["1", "99"]}, *ACTIVITIES_A["activities"][1:]]}
    report = match_report(_data(broken, INVENTORY_A), HUB_A_ACTIVITIES)
    assert not report.ok and report.reason == "device_ids" and report.unresolved == ("99",)
    report = match_report(_data(ACTIVITIES_A, INVENTORY_A), HUB_A_ACTIVITIES, ["Projector", "Tuner", "TV"])
    assert not report.ok and report.reason == "devices"
    assert not data_matches(_data({"activities": []}, INVENTORY_A), HUB_A_ACTIVITIES)
    assert not data_matches(_data(ACTIVITIES_A, INVENTORY_A), ["PowerOff"])
    assert not data_matches(_data(ACTIVITIES_A, INVENTORY_A), ["Watch TV", "Other 1", "Other 2"])   # 1 of 3


# --- client ----------------------------------------------------------------------------------------------------------

def test_normalize_host():
    assert normalize_host(" 192.0.2.10 ") == HOST_A
    assert normalize_host("Hub.Example") == "hub.example"
    assert normalize_host("2001:db8::1") == "[2001:db8::1]" and normalize_host("[2001:db8::1]") == "[2001:db8::1]"
    for bad in ("http://192.0.2.10", "192.0.2.10:8089", "192.0.2.10/x", "user@192.0.2.10", "a b", "", None, 5):
        assert normalize_host(bad) is None
    with pytest.raises(ValueError):
        NgClient(FakeSession(), "evil.example/path", TOKEN)


async def test_health_and_login_required():
    session = FakeSession({**ng_hub(HOST_A, login=False), **ng_hub(HOST_B, login=True)})
    a, b = NgClient(session, HOST_A), NgClient(session, HOST_B, TOKEN)
    assert (await a.health()).is_ng
    assert await a.login_required() is False                   # 200 without a token
    assert await b.login_required() is True                    # 401 without a token
    assert all("Authorization" not in h for u, h in session.calls), "health and the sign-in check go without a token"
    assert [act.name for act in (await b.activities()).activities][0] == "Watch TV"
    assert session.calls[-1][1]["Authorization"] == f"Bearer {TOKEN}"
    assert len(await b.inventory()) == 3


async def test_client_errors():
    session = FakeSession({
        url(HOST_A, "/api/activities"): (401, {}),
        url(HOST_A, "/api/inventory"): (500, {}),
        url(HOST_A, "/health"): (200, b"not json{"),
        url(HOST_B, "/health"): asyncio.TimeoutError(),
        url(HOST_B, "/api/activities"): (302, {}),
        url(HOST_B, "/api/inventory"): aiohttp.ClientOSError(),
    })
    a, b = NgClient(session, HOST_A), NgClient(session, HOST_B)
    with pytest.raises(NgAuthError) as err:
        await a.activities()
    assert err.value.status == 401 and "token missing" in str(err.value)
    with pytest.raises(NgResponseError):
        await a.inventory()
    with pytest.raises(NgResponseError):
        await a.health()
    with pytest.raises(NgTimeoutError):
        await b.health()
    with pytest.raises(NgResponseError):
        await b.login_required()                                # neither 200 nor 401: unknown
    with pytest.raises(NgConnectionError):
        await b.inventory()
    with pytest.raises(NgRefusedError):
        await NgClient(session, "192.0.2.99").health()          # unknown host: refused
    with pytest.raises(NgAuthError) as err:
        await NgClient(session, HOST_A, TOKEN).activities()
    assert "token rejected" in str(err.value)


async def test_client_serialises_its_requests():
    session = FakeSession(ng_hub(HOST_A))
    session.gate = asyncio.Event()
    client = NgClient(session, HOST_A)
    tasks = [asyncio.create_task(client.health()) for _ in range(4)]
    await asyncio.sleep(0.01)
    session.gate.set()
    await asyncio.gather(*tasks)
    assert session.max_active == 1


# --- cache -----------------------------------------------------------------------------------------------------------

async def test_cache_ttl_and_min_interval():
    clock, calls = Clock(), []

    async def fetch():
        calls.append(clock.now)
        return len(calls)

    cache = NgCache(ttl=300, min_interval=30, clock=clock)
    assert await cache.get("hub", fetch) == 1
    clock.now += 299
    assert await cache.get("hub", fetch) == 1                  # fresh
    clock.now += 2
    assert await cache.get("hub", fetch) == 2                  # older than the TTL: asked again
    clock.now += 1
    assert await cache.get("hub", fetch, force=True) == 2      # forced twice in a row: one request
    clock.now += 9
    assert await cache.get("hub", fetch) == 2
    assert await cache.get("hub", fetch, force=True) == 3
    assert await cache.get("other", fetch) == 4                # keys are independent
    assert cache.peek("hub") == 3 and cache.peek("none") is None
    cache.invalidate("hub")
    assert cache.peek("hub") is None and await cache.get("hub", fetch) == 5


async def test_cache_single_flight():
    gate, calls = asyncio.Event(), []

    async def fetch():
        calls.append(1)
        await gate.wait()
        return "data"

    cache = NgCache(clock=Clock())
    tasks = [asyncio.create_task(cache.get("hub", fetch)) for _ in range(5)]
    await asyncio.sleep(0.01)
    gate.set()
    assert await asyncio.gather(*tasks) == ["data"] * 5
    assert len(calls) == 1


async def test_cache_single_flight_shares_the_error():
    gate, calls = asyncio.Event(), []

    async def fetch():
        calls.append(1)
        await gate.wait()
        raise NgConnectionError("x")

    cache = NgCache(clock=Clock())
    tasks = [asyncio.create_task(cache.get("hub", fetch)) for _ in range(3)]
    await asyncio.sleep(0.01)
    gate.set()
    results = await asyncio.gather(*tasks, return_exceptions=True)
    assert all(isinstance(r, NgConnectionError) for r in results) and len(calls) == 1


async def test_cache_stale_on_error():
    clock, state = Clock(), {"fail": False, "n": 0}

    async def fetch():
        state["n"] += 1
        if state["fail"]:
            raise NgConnectionError("down")
        return f"v{state['n']}"

    cache = NgCache(ttl=60, min_interval=10, clock=clock)
    assert await cache.get("hub", fetch) == "v1"
    state["fail"] = True
    clock.now += 61
    assert await cache.get("hub", fetch) == "v1"               # the hub is down: the older value
    assert cache.info("hub") == {"cached": True, "age": 61.0, "stale": True, "lastError": "connection"}
    clock.now += 5
    assert await cache.get("hub", fetch) == "v1" and state["n"] == 2       # no new request within the interval
    state["fail"] = False
    clock.now += 10
    assert await cache.get("hub", fetch) == "v3" and cache.info("hub")["stale"] is False


async def test_cache_rejected_sign_in_is_never_hidden_by_old_data():
    clock, state = Clock(), {"fail": False}

    async def fetch():
        if state["fail"]:
            raise NgAuthError("revoked", 401)
        return "v"

    cache = NgCache(ttl=60, min_interval=10, clock=clock)
    assert await cache.get("hub", fetch) == "v"
    state["fail"] = True
    clock.now += 61
    for _ in range(2):          # the request itself and the remembered error
        with pytest.raises(NgAuthError):
            await cache.get("hub", fetch)
    assert cache.peek("hub") is None


async def test_cache_error_without_value_is_raised_and_not_retried_at_once():
    clock, calls = Clock(), []

    async def fetch():
        calls.append(1)
        raise NgAuthError("token missing", 401)

    cache = NgCache(min_interval=30, clock=clock)
    for _ in range(3):
        with pytest.raises(NgAuthError):
            await cache.get("hub", fetch)
    assert len(calls) == 1
    clock.now += 31
    with pytest.raises(NgAuthError):
        await cache.get("hub", fetch)
    assert len(calls) == 2


# --- detection -------------------------------------------------------------------------------------------------------

class SpyDict(dict):
    """A dict that records the keys read."""

    def __init__(self, *args, **kwargs) -> None:
        super().__init__(*args, **kwargs)
        self.read: list[str] = []

    def get(self, key, default=None):
        self.read.append(key)
        return super().get(key, default)

    def __getitem__(self, key):
        self.read.append(key)
        return super().__getitem__(key)


def _entry(domain, entry_id, data, options=None):
    return SimpleNamespace(domain=domain, entry_id=entry_id, data=SpyDict(data), options=SpyDict(options or {}),
                           runtime_data=SimpleNamespace(_secret=object()))


def test_candidate_hosts_from_entries_and_manual():
    entries = [
        _entry("harmony", "e1", {"host": "192.0.2.10", "name": "Living"}),
        _entry("harmony_ng", "e2", {"host": "192.0.2.10 ", "port": 8089, "token": "pat_" + "0" * 32}),   # case E
        _entry("harmony_ng", "e3", {"host": "192.0.2.20", "token": TOKEN}),
        _entry("other", "e4", {"host": "192.0.2.30"}),
        _entry("harmony", "e5", {}, {"host": "192.0.2.40"}),
        _entry("harmony", "e6", {"host": "http://bad/"}),
    ]
    found = detect.candidate_hosts(entries, ["192.0.2.50", "192.0.2.20", "not a host"])
    assert [(c.host, c.origins) for c in found] == [
        ("192.0.2.10", ("harmony:e1", "harmony_ng:e2")),
        ("192.0.2.20", ("harmony_ng:e3", "manual")),
        ("192.0.2.40", ("harmony:e5",)),
        ("192.0.2.50", ("manual",)),
    ]
    for entry in entries:
        assert set(entry.data.read) <= {"host"} and set(entry.options.read) <= {"host"}, "only the host is read"


def test_classify():
    ng = parse_health(HEALTH_NG)
    assert detect.classify(("manual",), ng, None) == ("ng", "ng")
    assert detect.classify(("harmony:e1",), parse_health({"service": "x"}), None) == ("unknown", "not_ng")
    assert detect.classify(("harmony:e1",), None, NgRefusedError()) == ("original", "refused")
    assert detect.classify(("harmony_ng:e1",), None, NgRefusedError()) == ("unknown", "refused")
    assert detect.classify(("harmony:e1", "harmony_ng:e2"), None, NgRefusedError()) == ("unknown", "refused")
    assert detect.classify(("manual",), None, NgRefusedError()) == ("unknown", "refused")
    assert detect.classify(("harmony:e1",), None, NgTimeoutError()) == ("unknown", "timeout")
    assert detect.classify(("harmony:e1",), None, NgConnectionError()) == ("unknown", "unreachable")
    assert detect.classify(("harmony:e1",), None, NgResponseError()) == ("unknown", "error")


async def test_async_detect_asks_only_known_addresses_one_by_one():
    entries = {
        "harmony": [_entry("harmony", "e1", {"host": "192.0.2.10"}), _entry("harmony", "e2", {"host": "192.0.2.11"})],
        "harmony_ng": [_entry("harmony_ng", "e3", {"host": "192.0.2.20", "token": TOKEN})],
    }
    hass = SimpleNamespace(config_entries=SimpleNamespace(async_entries=lambda domain: entries.get(domain, [])))
    session = FakeSession({
        **ng_hub("192.0.2.10", login=False),                   # case B: NG with compatibility mode, no sign-in
        **ng_hub("192.0.2.20", login=True),                    # case C: sign-in required
        url("192.0.2.30", "/health"): asyncio.TimeoutError(),  # manual, does not answer
    })                                                         # 192.0.2.11 refuses: original Logitech hub
    found = await detect.async_detect(hass, ["192.0.2.30"], session=session, timeout=1.0)
    assert [(d.host, d.kind, d.login_required, d.reason) for d in found] == [
        ("192.0.2.10", "ng", False, "ng"),
        ("192.0.2.11", "original", None, "refused"),
        ("192.0.2.20", "ng", True, "ng"),
        ("192.0.2.30", "unknown", None, "timeout"),
    ]
    assert found[0].version == "9.9.9" and found[1].origins == ("harmony:e2",)
    hosts = {re.match(r"http://([^:/]+):8089/", u).group(1) for u in session.urls()}
    assert hosts == {"192.0.2.10", "192.0.2.11", "192.0.2.20", "192.0.2.30"}, "no other address is asked (no scan)"
    assert {u.split(":8089")[1] for u in session.urls()} <= {"/health", "/api/activities"}
    assert session.max_active == 1, "never in parallel"
    assert all("Authorization" not in h for _, h in session.calls), "detection never sends a token"
    assert all(set(e.data.read) <= {"host"} for es in entries.values() for e in es)


# --- providers package and the NG provider ---------------------------------------------------------------------------

def test_providers_package_keeps_the_old_imports():
    from custom_components.harmony_deck import providers

    assert HarmonyProvider.id == "harmony" and HarmonyProvider.capabilities["hold"] is True
    assert providers.HubInfo is HubInfo and providers.HubProvider is HubProvider and providers.Capabilities is Capabilities
    assert not (PACKAGE / "providers.py").exists() and (PACKAGE / "providers" / "__init__.py").exists()


def test_ng_provider_is_wired_only_through_the_ng_modules():
    # step 2 wired the NG layer: only these modules use NG directly (was: detect.py and providers/ng.py only)
    users = [p.relative_to(PACKAGE).as_posix() for p in PACKAGE.rglob("*.py") if "__pycache__" not in p.parts
             and re.search(r"async_ng_enrichment|NgProvider|async_detect|from \.ng\b|from \.\.ng\b|from \.detect\b", p.read_text(encoding="utf-8"))]
    assert sorted(users) == ["detect.py", "diagnostics.py", "hubsettings.py", "ng_layer.py", "ngwire.py", "ngws.py", "providers/ng.py"]


async def test_ng_provider_enrichment_and_cache():
    session = FakeSession(ng_hub(HOST_A, login=True))
    provider = NgProvider(NgClient(session, HOST_A, TOKEN), cache=NgCache(clock=Clock()))
    result = await provider.async_enrichment(HUB_A_ACTIVITIES, HUB_A_DEVICES)
    assert result["status"] == "ok" and result["current"] == "Watch TV" and result["stale"] is False
    assert result["inputs"] == {"Watch TV": {"TV": "Hdmi1", "Receiver": "Sat"}, "Play Game": {"TV": "Hdmi2"}}
    assert result["members"]["Play Game"] == ["TV", "Console"]
    assert result["deviceMeta"] == {"TV": {"manufacturer": "ExampleCo", "model": "T-1", "type": "Television"},
                                    "Receiver": {"manufacturer": "ExampleCo", "type": "AudioVideoReceiver"}}
    assert result["match"] == {"ok": True, "reason": "ok", "activityRatio": 1.0}
    await provider.async_enrichment(HUB_A_ACTIVITIES)
    assert len(session.calls) == 2, "second call from the cache (activities + inventory once)"
    assert HOST_A not in json.dumps(result) and TOKEN not in json.dumps(result)


async def test_ng_enrichment_swapped_hosts_and_errors():
    hass = SimpleNamespace(data={})
    session = FakeSession({**ng_hub(HOST_A), **ng_hub(HOST_B, ACTIVITIES_B, INVENTORY_B, login=True)})
    # hub A was given the address of hub B: its data must be refused
    swapped = await async_ng_enrichment(hass, "harmony:a", HOST_B, TOKEN, hub_activities=HUB_A_ACTIVITIES, session=session)
    assert swapped["status"] == "mismatch" and swapped["inputs"] == {} and swapped["match"]["reason"] == "activities"
    ok = await async_ng_enrichment(hass, "harmony:a", HOST_A, None, hub_activities=HUB_A_ACTIVITIES, session=session)
    assert ok["status"] == "ok" and ok["inputs"]["Watch TV"] == {"TV": "Hdmi1", "Receiver": "Sat"}
    missing = await async_ng_enrichment(hass, "harmony:b", HOST_B, None, session=session)
    assert missing["status"] == "token_missing"
    rejected = await async_ng_enrichment(hass, "harmony:b2", HOST_B, "pat_WRONG000", session=session)
    assert rejected["status"] == "token_rejected"
    fixed = await async_ng_enrichment(hass, "harmony:b", HOST_B, TOKEN, session=session)      # new token: new provider
    assert fixed["status"] == "ok" and fixed["inputs"] == {"Movie Night": {"Projector": "Hdmi3"}} and fixed["match"] is None
    assert (await async_ng_enrichment(hass, "x", "http://192.0.2.10", TOKEN, session=session))["status"] == "invalid_host"
    down = await async_ng_enrichment(hass, "harmony:c", "192.0.2.77", None, session=session)
    assert down["status"] == "unreachable"


def test_build_enrichment_without_check():
    result = build_enrichment(_data(ACTIVITIES_B, INVENTORY_B), stale=True)
    assert result["status"] == "ok" and result["stale"] is True and result["current"] is None


# --- the token never leaks -------------------------------------------------------------------------------------------

def _ng_modules() -> list[Path]:
    return sorted([*(PACKAGE / "ng").rglob("*.py"), PACKAGE / "detect.py", *(PACKAGE / "providers").rglob("*.py")])


def test_no_module_logs_or_formats_the_token():
    log_call = re.compile(r"(_LOGGER|logging|logger|log)\.\w+\(|print\(|warnings\.warn\(")
    formatted = re.compile(r"\{[^{}]*(token|reveal)[^{}]*\}", re.IGNORECASE)
    found = []
    for path in _ng_modules():
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            where = f"{path.relative_to(PACKAGE).as_posix()}:{n}"
            if log_call.search(line) and re.search(r"token|secret|reveal|authorization", line, re.IGNORECASE):
                found.append(f"log {where}")
            if re.search(r"\bf[\"']", line) and formatted.search(line) and 'headers["Authorization"]' not in line:
                found.append(f"format {where}")
            if "%" in line and re.search(r"%\s*\(?[^)]*\btoken\b", line):
                found.append(f"percent {where}")
            if ".reveal()" in line and path.name != "client.py":
                found.append(f"reveal {where}")
            if "runtime_data" in line:
                found.append(f"runtime_data {where}")
    reveals = [n for n, line in enumerate((PACKAGE / "ng" / "client.py").read_text(encoding="utf-8").splitlines(), 1) if ".reveal()" in line]
    assert found == [] and len(reveals) <= 3


def test_detect_never_reads_a_token():
    text = (PACKAGE / "detect.py").read_text(encoding="utf-8")
    assert not re.search(r"""\[\s*["']token["']\s*\]|\.get\(\s*["']token["']""", text)


async def test_token_never_appears_in_logs_repr_or_errors(caplog):
    caplog.set_level(logging.DEBUG)

    leaking = aiohttp.ClientError(f"connection failed, headers: Authorization: Bearer {TOKEN}")
    session = FakeSession({
        **ng_hub(HOST_A, login=True),
        url(HOST_B, "/api/activities"): lambda headers: aiohttp.ClientError(f"boom {headers.get('Authorization')}"),
        url(HOST_B, "/api/inventory"): leaking,
        url(HOST_B, "/health"): (200, HEALTH_NG),
    })
    client = NgClient(session, HOST_A, TOKEN)
    secret = Secret(TOKEN)
    texts = [repr(client), str(client), repr(secret), str(secret), f"{secret}", repr(vars(client)), json.dumps(client.diagnostics())]
    assert client.diagnostics()["token"] == "***" and NgClient(session, HOST_A).diagnostics()["token"] == "not set"

    await client.activities()
    provider = NgProvider(client, cache=NgCache(clock=Clock()))
    texts += [repr(provider), json.dumps(provider.diagnostics()), json.dumps(await provider.async_enrichment(HUB_A_ACTIVITIES))]

    errors = []
    bad = NgClient(session, HOST_B, TOKEN)
    for call in (bad.activities, bad.inventory, NgClient(session, HOST_A, "pat_OTHER").activities):
        with pytest.raises(Exception) as info:
            await call()
        errors.append(info.value)
    for err in errors:
        assert err.__cause__ is None and err.__context__ is None, "no aiohttp error (with headers) is chained"
        texts += [str(err), repr(err), repr(err.args), "".join(traceback.format_exception(err))]
    bad_provider = NgProvider(bad, cache=NgCache(clock=Clock()))
    texts.append(json.dumps(await bad_provider.async_enrichment()))
    texts.append(json.dumps(await detect.probe(bad, ("manual",)), default=repr))

    hass = SimpleNamespace(data={})
    texts.append(json.dumps(await async_ng_enrichment(hass, "harmony:a", HOST_A, TOKEN, session=session)))
    texts.append(repr(hass.data))

    texts += [r.getMessage() for r in caplog.records] + [r.exc_text or "" for r in caplog.records] + [caplog.text]
    leaked = [t for t in texts if TOKEN in t or "TESTTOKEN" in t]
    assert leaked == []
    # the header itself was sent, to the hub only
    assert any(h.get("Authorization") == f"Bearer {TOKEN}" for u, h in session.calls)
    assert all(u.startswith(("http://192.0.2.10:8089/", "http://192.0.2.20:8089/")) for u in session.urls())


def test_secret_compares_without_showing():
    assert Secret(TOKEN).same_as(TOKEN) and Secret(TOKEN).same_as(Secret(TOKEN)) and not Secret(TOKEN).same_as("pat_X")
    assert not Secret(TOKEN).same_as(None)
    assert NgClient(FakeSession(), HOST_A, TOKEN).same_token(f" {TOKEN} ")
    assert NgClient(FakeSession(), HOST_A, "").same_token(None) and not NgClient(FakeSession(), HOST_A).has_token
