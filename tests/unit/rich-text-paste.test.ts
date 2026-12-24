import { describe, expect, it } from "vitest";
import {
  transformPastedRichHtml,
  wrapTablesForScroll,
} from "@/lib/rich-text-paste";

describe("rich-text-paste helpers", () => {
  it("normalizes H1 to H2, strips UI chrome and foreign fonts/spacing while keeping text-align, color, heading IDs, tables, images, links, lists", () => {
    const raw = `
      <h1 id="main-title" style="font-family: Arial; font-size: 32px; color: #ea580c">Tiêu đề chính</h1>
      <p style="font-family: Times New Roman; font-size: 18px; line-height: 2; background-color: yellow; margin-top: 20px; padding: 10px; text-align: center; color: #0b1b36">Đoạn căn giữa</p>
      <button type="button">Ẩn mục lục</button>
      <svg><path d="M0 0"/></svg>
      <script>alert(1)</script>
      <h2 id="sec-1">Mục 1</h2>
      <ul><li><span class="dot"></span><span>Nội dung 1</span></li></ul>
      <table><thead><tr><th><p style="margin-left:!important">Cột A</p></th></tr></thead><tbody><tr><td>Dữ liệu</td></tr></tbody></table>
      <figure><img src="https://example.com/a.jpg" alt="Ảnh" /><figcaption>Chú thích</figcaption></figure>
      <a href="#sec-1">Đi tới mục 1</a>
    `;

    const clean = transformPastedRichHtml(raw);
    expect(clean).toContain('<h2 id="main-title" style="color: #ea580c">Tiêu đề chính</h2>');
    expect(clean).toContain('<p style="text-align: center; color: #0b1b36">Đoạn căn giữa</p>');
    expect(clean).not.toContain("font-family");
    expect(clean).not.toContain("font-size");
    expect(clean).not.toContain("line-height");
    expect(clean).not.toContain("background-color");
    expect(clean).not.toContain("margin-top");
    expect(clean).not.toContain("padding");
    expect(clean).toContain('<h2 id="sec-1">Mục 1</h2>');
    expect(clean).not.toContain("<button");
    expect(clean).not.toContain("<svg");
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain('class="dot"');
    expect(clean).not.toContain("margin-left:!important");
    expect(clean).toContain("<table>");
    expect(clean).toContain('alt="Ảnh"');
    expect(clean).toContain('<a href="#sec-1">Đi tới mục 1</a>');
  });

  it("preserves <mark> highlight background and list-style-type on lists while stripping messy paragraph backgrounds", () => {
    const raw = `
      <p style="background-color: yellow"><mark style="background-color: #FEF08A; font-size: 20px">Nổi bật</mark></p>
      <ol style="list-style-type: lower-roman; margin-left: 12px"><li>Mục i</li></ol>
      <ul style="list-style-type: square"><li>Ý vuông</li></ul>
    `;
    const clean = transformPastedRichHtml(raw);
    expect(clean).toContain('<p><mark style="background-color: #FEF08A">Nổi bật</mark></p>');
    expect(clean).not.toContain("background-color: yellow");
    expect(clean).not.toContain("font-size");
    expect(clean).toContain('<ol style="list-style-type: lower-roman">');
    expect(clean).not.toContain("margin-left");
    expect(clean).toContain('<ul style="list-style-type: square">');
  });

  it("wraps standalone tables in .cic-table-scroll without double-wrapping", () => {
    const html = "<p>A</p><table><tr><td>1</td></tr></table><p>B</p><table><tr><td>2</td></tr></table>";
    const wrapped = wrapTablesForScroll(html);
    expect(wrapped.match(/class="cic-table-scroll"/g)?.length).toBe(2);
    expect(wrapTablesForScroll(wrapped)).toBe(wrapped);
  });
});
