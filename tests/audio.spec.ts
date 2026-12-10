import { expect, test } from "@playwright/test";

test("audio plays on first visit, after changing samples, and after returning", async ({ page }) => {
  await page.goto("/a02");
  for (let step = 0; step < 3; step++) {
    await page.locator("main [data-next]").click();
  }
  const player = page.locator("main .player").first();
  const audio = player.locator("audio");
  const play = async () => {
    await player.getByRole("button").click();
    await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0);
    await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.error)).toBeNull();
  };
  await play();
  const oldSrc = await audio.getAttribute("src");
  await page.locator("main .slider input").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(audio).not.toHaveAttribute("src", oldSrc!);
  await expect(player.getByRole("button")).toHaveAttribute("aria-label", /^Play:/);
  await play();
  await page.locator("main .dots button").first().click();
  await expect(player).toHaveCount(0);
  await page.locator("main .dots button").nth(3).click();
  await play();
});
