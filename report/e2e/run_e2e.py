"""ClubLink browser end-to-end tests (Playwright for Python, Chrome): scenarios E2E-1 to E2E-8 of report Section 5.12.3.

Start the backend on a freshly seeded database (python seed.py; uvicorn app.main:app --port 8000)
and the frontend (npm run dev, http://127.0.0.1:5173), then run:  pip install playwright && python run_e2e.py
The result is written to e2e_run.txt; a screenshot is saved only for a failed scenario.
"""
import os, sys, time, datetime
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("E2E_BASE", "http://127.0.0.1:5173")
OUT = os.path.dirname(os.path.abspath(__file__))
PW = "Campus123!"
STAMP = str(int(time.time()))[-5:]
NEW_STUDENT = f"deniz.e2e{STAMP}@campus.edu"
NEW_CLUB = f"Chess Club {STAMP}"
NEW_EVENT = f"E2E Hackathon Briefing {STAMP}"
results = []


def login(pg, email):
    pg.goto(BASE + "/login")
    pg.evaluate("sessionStorage.clear()")  # start every login from a clean session
    pg.goto(BASE + "/login")
    pg.fill("input[name=email], input#email", email)
    pg.fill("input[name=password], input#password", PW)
    pg.click('button:has-text("Sign In")')
    pg.wait_for_url("**/dashboard")


def logout(pg):
    pg.click("text=Logout")
    pg.wait_for_url("**/login")


def scenario(pg, code, title, shot):
    def deco(fn):
        t0 = time.time()
        try:
            fn()
            status, note = "PASS", ""
        except Exception as e:  # record and continue with the next scenario
            status, note = "FAIL", str(e).splitlines()[0][:200]
        if status == "FAIL":  # keep a screenshot only when a scenario fails
            pg.screenshot(path=os.path.join(OUT, shot), type="jpeg", quality=70)
        results.append((code, title, status, round(time.time() - t0, 1), shot, note))
        print(f"{code} {status} {title} {note}")
        return fn
    return deco


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
    pg = browser.new_page(viewport={"width": 1400, "height": 900})
    pg.set_default_timeout(10000)

    @scenario(pg, "E2E-1", "Register a new student with mandatory KVKK consent", "e2e1_register.jpg")
    def _():
        pg.goto(BASE + "/register")
        pg.fill("input[name=name], input#name", "Deniz Test")
        pg.fill("input[name=email], input#email", NEW_STUDENT)
        pg.fill("input[name=department], input#department", "Software Engineering")
        pg.fill("input[name=year], input#year", "2")
        pg.fill("input[name=password], input#password", PW)
        pg.fill("input[name=confirm], input#confirm", PW)
        pg.click("button[type=submit]")  # without consent: browser blocks the form
        pg.wait_for_timeout(800)
        assert pg.locator("text=Account created").count() == 0, "account created without KVKK consent"
        pg.check("input[name=kvkk], input#kvkk")
        pg.click("button[type=submit]")
        expect(pg.locator("text=Account created")).to_be_visible()
        login(pg, NEW_STUDENT)
        expect(pg.locator("text=Welcome back, Deniz")).to_be_visible()

    @scenario(pg, "E2E-2", "Student reserves a seat and sees the QR ticket", "e2e2_ticket_qr.jpg")
    def _():
        pg.goto(BASE + "/events")
        pg.click("text=AI and Robotics Day")
        pg.click('button:has-text("Register for Event")')
        pg.wait_for_url("**/confirmation/*")
        expect(pg.locator("text=Confirmed")).to_be_visible()
        expect(pg.locator("text=REG-2026-")).to_be_visible()
        expect(pg.locator('img[alt="Ticket QR code for event check-in"]')).to_be_visible()
        pg.goto(BASE + "/registrations")
        expect(pg.locator("text=AI and Robotics Day").first).to_be_visible()
        pg.go_back()  # back to the ticket for the screenshot
        expect(pg.locator('img[alt="Ticket QR code for event check-in"]')).to_be_visible()

    @scenario(pg, "E2E-3", "Student applies for club membership", "e2e3_apply_club.jpg")
    def _():
        pg.goto(BASE + "/clubs")
        pg.click("text=Software and Technology Club")
        pg.select_option("select[name=interest], select#interest", index=1)
        pg.fill("textarea[name=introduction], textarea#introduction", "I would like to join the coding workshops.")
        pg.click('button:has-text("Submit Request")')
        pg.wait_for_timeout(1000)
        pg.goto(BASE + "/applications")
        expect(pg.locator("text=Software and Technology Club").first).to_be_visible()
        expect(pg.locator("text=Pending").first).to_be_visible()

    @scenario(pg, "E2E-4", "Student updates the profile", "e2e4_profile.jpg")
    def _():
        pg.goto(BASE + "/profile")
        pg.fill("input[name=department], input#department", "Computer Engineering")
        pg.fill("textarea[name=bio], textarea#bio", "E2E test profile")
        pg.click('button:has-text("Save Changes")')
        pg.wait_for_timeout(1000)
        pg.reload()
        expect(pg.locator("input[name=department], input#department")).to_have_value("Computer Engineering")

    @scenario(pg, "E2E-5", "Club manager approves the membership application", "e2e5_approve.jpg")
    def _():
        login(pg, "emma.carter@campus.edu")
        pg.goto(BASE + "/applications")
        card = pg.locator("article, .card, li, div").filter(has_text=NEW_STUDENT).filter(
            has=pg.locator('button:has-text("Approve")')).last
        card.locator('button:has-text("Approve")').click()
        pg.wait_for_timeout(1000)
        pg.click('button:has-text("Approved")')
        expect(pg.locator(f"text={NEW_STUDENT}")).to_be_visible()

    @scenario(pg, "E2E-6", "Club manager creates and publishes an event", "e2e6_create_event.jpg")
    def _():
        day = datetime.date.today() + datetime.timedelta(days=14)
        pg.goto(BASE + "/manage/events/new")
        pg.fill("input[name=title], input#title", NEW_EVENT)
        pg.select_option("select[name=category], select#category", label="Technology")
        pg.fill("textarea[name=description], textarea#description", "Briefing for the spring hackathon, created by the E2E test.")
        pg.fill("input[name=date], input#date", day.isoformat())
        pg.fill("input[name=start], input#start", "15:00")
        pg.fill("input[name=end], input#end", "16:30")
        pg.fill("input[name=capacity], input#capacity", "40")
        pg.fill("input[name=location], input#location", "Engineering B-101")
        pg.fill("input[name=deadline], input#deadline", (day - datetime.timedelta(days=1)).isoformat() + "T18:00")
        pg.locator('button:has-text("Create Event")').last.click()
        pg.wait_for_timeout(1500)
        pg.goto(BASE + "/manage/events")
        expect(pg.locator(f"text={NEW_EVENT}")).to_be_visible()

    @scenario(pg, "E2E-7", "Club manager records and saves attendance", "e2e7_attendance.jpg")
    def _():
        pg.goto(BASE + "/attendance")
        pg.select_option("select[name=event], select#event", label="AI and Robotics Day")
        pg.wait_for_timeout(800)
        # every participant must be marked before saving: new student present, the other one absent
        for tr in pg.locator("tbody tr").all():
            mark = "Present" if "Deniz Test" in tr.inner_text() else "Absent"
            tr.locator("select").select_option(label=mark)
        pg.click('button:has-text("Save Attendance")')
        pg.wait_for_timeout(1200)
        pg.reload()
        pg.select_option("select[name=event], select#event", label="AI and Robotics Day")
        pg.wait_for_timeout(800)
        expect(pg.locator("text=1 present")).to_be_visible()
        expect(pg.locator("text=Saved").first).to_be_visible()

    @scenario(pg, "E2E-8", "Admin creates a club and assigns a manager; the new manager sees the club",
              "e2e8_admin_new_manager.jpg")
    def _():
        login(pg, "admin@campus.edu")
        pg.click('button:has-text("Create New Club")')
        pg.fill("input[name=name], input#name", NEW_CLUB)
        pg.select_option("select[name=category], select#category", label="Social")
        pg.fill("textarea[name=description], textarea#description", "Weekly chess games and tournaments.")
        pg.click('button:has-text("Save Club")')
        pg.wait_for_timeout(1200)
        pg.goto(BASE + "/admin/roles")
        pg.select_option("select[name=club], select#club", label=NEW_CLUB)
        pg.select_option("select[name=manager], select#manager", label=f"Deniz Test ({NEW_STUDENT})")
        pg.click('button:has-text("Assign Club Manager")')
        pg.wait_for_timeout(1200)
        logout(pg)
        login(pg, NEW_STUDENT)
        expect(pg.locator(f"text={NEW_CLUB}").first).to_be_visible()

    browser.close()

with open(os.path.join(OUT, "e2e_run.txt"), "w", encoding="utf-8") as f:
    f.write("ClubLink - browser end-to-end tests (Playwright + Google Chrome, headless)\n")
    f.write(f"Run: {datetime.datetime.now():%d %B %Y %H:%M}, frontend {BASE}, backend on a freshly seeded SQLite database\n\n")
    for code, title, status, sec, shot, note in results:
        f.write(f"{code:6} {status:4} {sec:5}s  {title}{'  [' + shot + '] ' + note if note else ''}\n")
    passed = sum(r[2] == "PASS" for r in results)
    f.write(f"\nResult: {passed}/{len(results)} scenarios passed\n")
print(f"{sum(r[2]=='PASS' for r in results)}/{len(results)} passed")
sys.exit(0 if all(r[2] == "PASS" for r in results) else 1)
