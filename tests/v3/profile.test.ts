import content from "../../src/content";
import { renderPage } from "../../src/v3/render/page";
import { renderProfile } from "../../src/v3/render/sections";

const page = (): Document => new DOMParser().parseFromString(renderPage(content), "text/html");

test("Profile comes straight after the hero, and the hero has no portrait", () => {
  const doc = page();
  expect(doc.querySelector(".hero")!.nextElementSibling!.id).toBe("profile");
  expect(doc.querySelector(".hero img")).toBeNull();
});

test("Profile shows the photo, the lead and both paragraphs", () => {
  const doc = page();
  const img = doc.querySelector("#profile img")!;
  expect(img.getAttribute("src")).toBe(content.profile.photoPath);
  expect(img.getAttribute("alt")).toBe("Portrait of Jason Joseph Tjiadi");
  expect(doc.querySelector(".profile-lead")!.textContent).toBe(content.about.lead);
  expect([...doc.querySelectorAll(".profile-body")].map((p) => p.textContent)).toEqual(content.about.paragraphsV3);
});

test("Profile copy is the CV-checked about text, not a second version of it", () => {
  for (const p of content.about.paragraphsV3) expect(content.about.body).toContain(p);
});

test("Profile lists four facts, and never the phone or availability", () => {
  const doc = page();
  expect([...doc.querySelectorAll("#profile dt")].map((d) => d.textContent)).toEqual(["based in", "works in", "day to day", "speaks"]);
  expect([...doc.querySelectorAll("#profile dd")].map((d) => d.textContent)).toEqual([
    "Singapore",
    "Fintech & Banking",
    "SQL, Python, and BI tools",
    "English and Bahasa Indonesia",
  ]);
  const html = renderProfile(content);
  expect(html).not.toContain(content.contact.phone);
  expect(html).not.toContain(content.contact.availability);
});

test("the nav links to Profile first", () => {
  expect(page().querySelector(".links a")!.getAttribute("href")).toBe("#profile");
});
