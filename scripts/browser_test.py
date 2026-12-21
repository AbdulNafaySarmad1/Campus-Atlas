"""Smoke test the built UI against the actual Rust server; no mocked APIs."""
import os, subprocess, time, urllib.request, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
port=8790
url=f"http://127.0.0.1:{port}"
with tempfile.TemporaryDirectory() as tmp:
    env=dict(os.environ,ATLAS_DB=str(Path(tmp)/"test.sqlite"),ATLAS_DIST=str(ROOT/"frontend/dist"),ATLAS_BIND=f"127.0.0.1:{port}")
    binary=ROOT/"backend/target/debug/campus-atlas"
    server=subprocess.Popen([str(binary)],env=env)
    try:
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        for _ in range(100):
            try:
                with opener.open(url+"/api/health",timeout=1) as r:
                    assert r.status==200
                    break
            except OSError:time.sleep(.1)
        else:raise RuntimeError("Rust server not reachable")
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox"])
            page=browser.new_page(viewport={"width":1440,"height":950},device_scale_factor=1)
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.goto(url)
            expect(page.get_by_role("button",name="Shortest route")).to_be_visible()
            expect(page.get_by_role("button",name="Alternative 1")).to_be_visible()
            Path(ROOT/"test-results").mkdir(exist_ok=True)
            page.screenshot(path=str(ROOT/"test-results/desktop.png"),full_page=True)
            page.get_by_role("button",name="Alternative 1").click()
            expect(page.locator(".route-choice.selected")).to_contain_text("Alternative 1")
            page.get_by_label("Destination",exact=True).select_option("library")
            expect(page.locator(".route-choice.selected")).to_contain_text("248 m")
            page.get_by_role("button",name="Path closures").click()
            page.get_by_label("Main entrance ↔ West walk").check()
            expect(page.get_by_text("No usable route.",exact=False)).to_be_visible()
            page.get_by_role("button",name="Reopen all paths").click()
            expect(page.locator(".route-choice.selected")).to_contain_text("248 m")
            page.get_by_role("button",name="Path closures").click()
            page.get_by_role("button",name="Graph lab").click()
            page.get_by_label("Routing algorithm").select_option("astar")
            expect(page.locator(".route-choice.selected")).to_contain_text("248 m")
            page.get_by_role("button",name="Directory").click()
            page.get_by_placeholder("Search buildings").fill("science")
            page.locator(".directory").get_by_role("button",name="Science Centre").click()
            expect(page.get_by_label("Destination",exact=True)).to_have_value("science")
            page.get_by_label("Ask for a route").fill("main entrance to library, step-free")
            page.get_by_role("button",name="Find route from request").click()
            expect(page.get_by_label("Destination",exact=True)).to_have_value("library")
            expect(page.get_by_role("button",name="Step-free")).to_have_attribute("aria-pressed","true")
            page.get_by_role("button",name="Zoom in").click()
            page.get_by_role("button",name="Reset map view").click()
            page.set_viewport_size({"width":390,"height":844})
            page.screenshot(path=str(ROOT/"test-results/mobile.png"),full_page=True)
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"),"horizontal overflow"
            assert not errors,errors
            browser.close()
            print("Browser smoke: desktop/mobile, route alternatives, endpoint change, closures, reroute, A*, directory, assistant, map controls, no page errors — PASS")
    finally:server.terminate();server.wait(timeout=5)
