import { test, expect } from "@playwright/test";
import { WORKBOOK_INDEX } from "../content/workbook/index";

test("workbook overview, filters and independent progress", async ({page})=>{
  await page.goto("/labs");
  await expect(page.locator(".workbook-card")).toHaveCount(19);
  await page.getByLabel("Kind",{exact:true}).selectOption("drawing");
  await expect(page.locator(".workbook-card")).toHaveCount(2);
  await page.goto("/labs/a07");
  await page.locator(".workbook-steps input").first().check();
  await page.getByRole("button",{name:"Mark lab done",exact:true}).click();
  await page.reload();
  await expect(page.locator(".workbook-steps input").first()).toBeChecked();
  await expect(page.getByRole("button",{name:"Lab done ✓",exact:true})).toHaveAttribute("aria-pressed","true");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("voice-lab-progress")||"{}"));
  expect(saved.workbook_a07.done).toBe(true);
  expect(saved.prog_A01).toBeUndefined();
});

test("answer keys stay hidden until revealed; all five diagrams render",async({page})=>{
  for(const [code,count] of [["a01",1],["a09",2],["a11",2]] as const){
    await page.goto(`/labs/${code}`);
    await expect(page.locator(".workbook-diagram")).toHaveCount(0);
    for(const button of await page.getByRole("button",{name:/Reveal diagram/}).all())await button.click();
    await expect(page.locator(".workbook-diagram svg")).toHaveCount(count);
    await page.getByRole("button",{name:"Hide answers",exact:true}).click();
    await expect(page.locator(".workbook-diagram")).toHaveCount(0);
  }
});

test("INVITE annotations, four puzzles, capture notes and word counter",async({page})=>{
  await page.goto("/labs/a10");
  await page.locator(".workbook-invite button").first().click();
  await expect(page.locator(".workbook-invite button").first()).toHaveAttribute("aria-expanded","true");
  await page.goto("/labs/a12");
  await expect(page.getByRole("button",{name:"Reveal workbook answer",exact:true})).toHaveCount(4);
  await page.getByRole("textbox").first().fill("m=audio 30000 RTP/AVP 8 0 101");
  await page.getByRole("button",{name:"Reveal workbook answer",exact:true}).first().click();
  await page.reload();
  await expect(page.getByRole("textbox").first()).toHaveValue("m=audio 30000 RTP/AVP 8 0 101");
  await page.goto("/labs/a13");
  await page.locator(".workbook-annotation input").first().fill("practice-call");
  await page.reload();
  await expect(page.locator(".workbook-annotation input").first()).toHaveValue("practice-call");
  await page.goto("/labs/a17");
  await page.getByRole("textbox").first().fill("one two three");
  await expect(page.locator("#workbook-word-count")).toContainText("3/150");
});

test("production refuses local runner and all lab routes render",async({page,request})=>{
  const response=await request.post("/api/labs/a03/run",{data:{filename:"wav_lab.py",files:{"wav_lab.py":"print('no')"}}});
  expect(response.status()).toBe(403);
  for(const lab of WORKBOOK_INDEX){
    await page.goto(`/labs/${lab.code}`);
    await expect(page.locator("h1")).toHaveText(lab.name);
  }
});

test("Monaco edits persist, download, and reset to source",async({page})=>{
  await page.goto("/labs/a03");
  await page.locator(".monaco-editor").waitFor();
  await page.locator(".monaco-editor .view-lines").click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("print('edited locally')\n");
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem("voice-lab-progress")||"{}").workbook_code_a03?.["wav_lab.py"])).toBe("print('edited locally')\n");
  await page.reload();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("edited locally");
  const downloadPromise=page.waitForEvent("download");
  await page.locator(".workbook-runner").getByRole("button",{name:"Download",exact:true}).click();
  expect((await downloadPromise).suggestedFilename()).toBe("wav_lab.py");
  await page.getByRole("button",{name:"Reset to workbook code",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem("voice-lab-progress")||"{}").workbook_code_a03?.["wav_lab.py"])).toContain("# wav_lab.py");
});
