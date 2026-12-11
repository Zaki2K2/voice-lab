import { describe,it,expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { WORKBOOK_LABS } from "../../content/workbook/labs";
import { WORKBOOK_INDEX } from "../../content/workbook/index";
import { EMPTY_PROGRESS, workbookState } from "../../features/workbook/progress";

describe("workbook source and progress invariants",()=>{
  it("keeps editor originals identical to the runnable files",()=>{
    for(const lab of WORKBOOK_LABS)for(const script of lab.scripts){
      expect(script.code.replace(/\r\n/g,"\n"),`${lab.code}/${script.filename}`).toBe(fs.readFileSync(path.join("labs",lab.code,script.filename),"utf8").replace(/\r\n/g,"\n"));
    }
  });
  it("keeps all19 routes unique and citations attached to teaching points",()=>{
    expect(WORKBOOK_LABS).toHaveLength(19);
    expect(new Set(WORKBOOK_LABS.map(l=>l.code)).size).toBe(19);
    expect(WORKBOOK_INDEX.map(l=>l.code)).toEqual(WORKBOOK_LABS.map(l=>l.code));
    for(const lab of WORKBOOK_LABS){
      expect(lab.knowledge.length).toBeGreaterThanOrEqual(3);
      expect(lab.knowledge.length).toBeLessThanOrEqual(6);
      for(const point of [...lab.knowledge,...lab.steps,...lab.why]){
        expect(point.page).toBeGreaterThanOrEqual(1);expect(point.page).toBeLessThanOrEqual(40);
      }
    }
  });
  it("records completion explicitly rather than assuming a successful run finishes the lab",()=>{
    expect(workbookState(EMPTY_PROGRESS)).toBe("new");
    expect(workbookState({...EMPTY_PROGRESS,ran:true})).toBe("doing");
    expect(workbookState({...EMPTY_PROGRESS,done:true})).toBe("done");
  });
});
