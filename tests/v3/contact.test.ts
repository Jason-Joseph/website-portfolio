import content from "../../src/content";
import { renderContact } from "../../src/v3/render/sections";
import { initContact, riseProgress } from "../../src/v3/contact";

const button = () => document.querySelector<HTMLButtonElement>("#copy-email")!;
const settle = () => new Promise((r) => setTimeout(r));

function mount(writeText: (s: string) => Promise<void>): void {
  document.body.innerHTML = renderContact(content);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  initContact();
}

test("Copy puts the email on the clipboard and says so", async () => {
  const copied: string[] = [];
  mount(async (s) => void copied.push(s));
  expect(button().hidden).toBe(false);
  button().click();
  await settle();
  expect(copied).toEqual([content.contact.email]);
  expect(button().textContent).toBe("Copied");
});

test("when the browser blocks copying, the address is selected instead", async () => {
  mount(() => Promise.reject(new Error("denied")));
  button().click();
  await settle();
  expect(button().textContent).toBe("Selected");
  expect(getSelection()!.toString()).toBe(content.contact.email);
});

test("the glow rises from 0 as the section enters to 1 once it is fully in view", () => {
  expect(riseProgress(900, 760, 900)).toBe(0);
  expect(riseProgress(520, 760, 900)).toBeCloseTo(0.5);
  expect(riseProgress(140, 760, 900)).toBe(1);
  expect(riseProgress(-500, 1200, 900)).toBe(1);
});
