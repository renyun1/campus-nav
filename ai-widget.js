(function () {
  const css = document.createElement("style");
  css.textContent = `
  #awFab{position:fixed;right:20px;bottom:20px;z-index:9998;width:56px;height:56px;border-radius:50%;background:#2563eb;color:#fff;border:none;font-size:24px;cursor:pointer;box-shadow:0 8px 22px rgba(37,99,235,.35)}
  #awWin{position:fixed;right:20px;bottom:86px;z-index:9999;width:380px;max-width:calc(100vw - 24px);max-height:85vh;overflow:auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 18px 50px rgba(15,23,42,.22);display:none;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#0f172a}
  #awWin.open{display:block}
  .aw-h{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0;border-radius:14px 14px 0 0}
  .aw-h b{font-size:14px}
  .aw-h button{border:none;background:transparent;font-size:16px;cursor:pointer;color:#64748b}
  .aw-b{padding:12px 14px}
  .aw-b label{display:block;font-size:12px;color:#64748b;margin:8px 0 4px;font-weight:600}
  .aw-b select,.aw-b textarea,.aw-b input{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;font-family:inherit;background:#f8fafc;outline:none}
  .aw-b textarea{min-height:76px;resize:vertical;line-height:1.5}
  .aw-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .aw-row button{flex:1;min-width:100px;padding:8px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;font-size:12px;cursor:pointer}
  .aw-row button.pri{background:#2563eb;color:#fff;border-color:#2563eb}
  .aw-score{font-size:26px;font-weight:800;color:#2563eb}
  .aw-dim{font-size:12px;color:#334155;margin-top:6px;line-height:1.6}
  .aw-tips{font-size:12px;color:#92400e;background:#fefce8;border:1px solid #fde68a;border-radius:8px;padding:8px 10px;margin-top:8px;line-height:1.6}
  .aw-out{white-space:pre-wrap;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.6;margin-top:8px;max-height:160px;overflow:auto}
  .aw-api{margin-top:10px;border-top:1px dashed #e2e8f0;padding-top:8px;font-size:12px}
  .aw-api summary{cursor:pointer;color:#2563eb;font-weight:600}
  @media(max-width:480px){#awWin{right:12px;bottom:80px;width:calc(100vw - 24px)}}
  `;
  document.head.appendChild(css);

  const html = `
  <button id="awFab" title="AI简历评估与优化">🤖</button>
  <div id="awWin">
    <div class="aw-h"><b>🤖 AI 简历评估与优化</b><button id="awClose">✕</button></div>
    <div class="aw-b">
      <label>简历文本（可自动同步当前简历，也可直接粘贴）</label>
      <textarea id="awText" placeholder="点击“同步当前简历”，或粘贴你的简历/经历"></textarea>
      <label>目标行业</label>
      <select id="awInd">
        <option value="cs">计算机 / 互联网</option>
        <option value="mech">机械 / 制造 / 重工</option>
        <option value="med">医疗 / 医药 / 器械</option>
        <option value="food">酿酒 / 食品 / 饮料</option>
        <option value="arts">文科 / 传媒 / 出版</option>
        <option value="fin">银行 / 金融</option>
        <option value="general">综合 / 央企国企</option>
      </select>
      <div class="aw-row">
        <button id="awSync">同步当前简历</button>
        <button id="awEval" class="pri">评估简历</button>
      </div>
      <div class="aw-row">
        <button id="awOpt" class="pri">一键STAR优化</button>
        <button id="awApply">写回简历经历</button>
      </div>
      <div id="awResult"></div>
      <div class="aw-row">
        <button id="awCopy">复制优化文本</button>
        <button id="awPrompt">复制AI提示词</button>
      </div>
      <details class="aw-api">
        <summary>可选：接入真AI深评（DeepSeek等）</summary>
        <label>API地址</label><input id="awUrl" value="https://api.deepseek.com/v1/chat/completions">
        <label>API Key（只存本地）</label><input id="awKey" type="password" placeholder="sk-...">
        <label>模型</label><input id="awModel" value="deepseek-chat">
        <div class="aw-row"><button id="awReal">真AI深度评估</button><button id="awSave">保存配置</button></div>
      </details>
    </div>
  </div>`;
  document.body.insertAdjacentHTML("beforeend", html);
  const $ = id => document.getElementById(id);
const win = $("awWin");
$("awFab").onclick = () => win.classList.toggle("open");
$("awClose").onclick = () => win.classList.remove("open");

const kwMap = {
  cs: ["开发","算法","接口","数据库","性能","优化","项目","实习","并发","Git","Linux","Python","Java","SQL"],
  mech: ["机械","设计","工艺","仿真","自动化","PLC","CAD","SolidWorks","设备","调试","降本","良率"],
  med: ["临床","实验","研发","药学","生物","GMP","QC","合规","数据","注册"],
  food: ["酿酒","发酵","品控","质检","配方","工艺","食品安全","生产"],
  arts: ["编辑","策划","采写","新媒体","传播","选题","出版","文案","阅读量","采访"],
  fin: ["金融","财务","营销","风控","合规","数据","客户","报表","行测","柜面"],
  general: ["项目","组织","协调","公文","实习","调研","党员","志愿"]
};

function getResumeFromPage() {
  const val = id => (document.getElementById(id)?.value || "").trim();
  if (val("fName") || val("fExp")) {
    return [val("fName")+" "+val("fTarget"), val("fPhone")+" "+val("fEmail"), val("fDegree")+" "+val("fEdu"), val("fExp"), val("fSkill")].filter(Boolean).join("\n");
  }
  try {
    const d = JSON.parse(localStorage.getItem("campus_resume_v1") || "{}");
    return [d.fName+" "+d.fTarget, d.fPhone+" "+d.fEmail, d.fDegree+" "+d.fEdu, d.fExp, d.fSkill].filter(Boolean).join("\n");
  } catch (e) { return ""; }
}

$("awSync").onclick = () => {
  const t = getResumeFromPage();
  if (t) {
    $("awText").value = t;
    $("awResult").innerHTML = `<div class="aw-tips">已同步当前简历。</div>`;
  } else {
    $("awResult").innerHTML = `<div class="aw-tips">未检测到简历页数据，请直接粘贴简历文本。</div>`;
  }
};

function evaluate() {
  const text = $("awText").value.trim();
  if (!text) {
    $("awResult").innerHTML = `<div class="aw-tips">请先同步或粘贴简历内容。</div>`;
    return;
  }
  const lines = text.split("\n").map(x => x.trim()).filter(Boolean);
  const tips = [];
  let s1 = 0, s2 = 0, s3 = 0, s4 = 0, s5 = 0;

  if (/[\u4e00-\u9fa5]{2,4}/.test(text) && text.length > 30) s1 += 8; else tips.push("补充姓名与基本信息。");
  if (/1[3-9]\d{9}/.test(text)) s1 += 6; else tips.push("补充 11 位手机号。");
  if (/[\w.-]+@[\w.-]+/.test(text)) s1 += 6; else tips.push("补充邮箱。");

  if (lines.length >= 5) s2 += 10; else tips.push("内容偏少，建议增加实习/项目/技能行。");
  if (/(大学|学院|本科|硕士|博士|20\d{2})/.test(text)) s2 += 10; else tips.push("教育背景写清学校、专业、学历、时间。");

  const nums = (text.match(/\d+(\.\d+)?(%|人|万|千|小时|天|次|倍|个|项|元)?/g) || []).length;
  s3 = Math.min(20, nums * 4);
  if (nums < 3) tips.push("量化结果偏少：补充百分比、人数、金额、效率提升等数字。");

  const verbs = (text.match(/(负责|主导|参与|搭建|优化|设计|实现|开发|组织|策划|分析|推进|完成|提升|降低|节省|撰写|运营)/g) || []).length;
  s4 = Math.min(20, verbs * 3);
  if (verbs < 3) tips.push("经历描述多用动作动词开头（负责/主导/优化/搭建等）。");

  const kw = kwMap[$("awInd").value] || [];
  const hit = kw.filter(k => text.toLowerCase().includes(k.toLowerCase()));
  s5 = Math.min(20, Math.round(hit.length / Math.max(4, kw.length) * 20));
  if (hit.length < 3) tips.push("目标行业关键词匹配少，把相关工具/业务词写进经历。");

  const total = s1 + s2 + s3 + s4 + s5;
  const level = total >= 85 ? "A（竞争力强）" : total >= 70 ? "B（良好，可微调）" : total >= 55 ? "C（及格，需重点优化）" : "D（信息不足，建议重写）";

  $("awResult").innerHTML = `
    <div style="margin-top:10px"><span class="aw-score">${total} 分</span> <span style="font-size:12px;color:#64748b">${level}</span></div>
    <div class="aw-dim">基本信息 ${s1}/20 ｜ 结构经历 ${s2}/20 ｜ 量化成果 ${s3}/20 ｜ 动词STAR ${s4}/20 ｜ 行业匹配 ${s5}/20</div>
    <div class="aw-tips">${tips.length ? tips.map(t => "• " + t).join("<br>") : "结构完整，建议继续用 STAR 法则细化每条经历。"}</div>`;
}
    function starOptimize() {
    const text = $("awText").value.trim();
    if (!text) {
      $("awResult").innerHTML = `<div class="aw-tips">先粘贴简历或经历再优化。</div>`;
      return;
    }
    const out = text.split("\n").map(x => x.trim()).filter(Boolean).map(line => {
      let s = line.replace(/^[·•\-\d\.、\s]+/, "");
      if (!/(负责|主导|参与|完成|搭建|优化|设计|实现|开发|组织|策划|分析|推进|提升|降低|节省)/.test(s)) s = "负责" + s;
      if (!/\d+(\.\d+)?(%|人|万|千|小时|天|次|倍|个|项)?/.test(s)) s += "（建议补充量化：提升XX% / 覆盖XX人 / 节省XX小时）";
      return "• " + s;
    }).join("\n");
    $("awText").value = out;
    $("awResult").innerHTML = `<div class="aw-tips">已按 STAR 结构优化，可点“复制优化文本”或“写回简历经历”。</div><div class="aw-out">${out}</div>`;
  }

  $("awEval").onclick = evaluate;
  $("awOpt").onclick = starOptimize;

  $("awCopy").onclick = async () => {
    const t = $("awText").value.trim();
    if (!t) return;
    try {
      await navigator.clipboard.writeText(t);
      $("awResult").innerHTML = `<div class="aw-tips">已复制优化文本。</div>`;
    } catch(e){}
  };

  $("awApply").onclick = () => {
    const t = $("awText").value.trim();
    const exp = document.getElementById("fExp");
    if (exp && t) {
      exp.value = t;
      exp.dispatchEvent(new Event("input", { bubbles: true }));
      $("awResult").innerHTML = `<div class="aw-tips">已写回简历页“实习/项目经历”，右侧预览已同步更新。</div>`;
    } else {
      $("awResult").innerHTML = `<div class="aw-tips">当前不在简历编辑页，请先复制文本再粘贴到对应位置。</div>`;
    }
  };

  $("awPrompt").onclick = async () => {
    const text = $("awText").value.trim();
    const ind = $("awInd").options[$("awInd").selectedIndex].text;
    const prompt = `请作为校招简历顾问，对下面简历进行100分制评估（基本信息、结构经历、量化成果、动词与STAR、${ind}关键词匹配），指出问题，并逐条用STAR法则重写经历，补充合理量化占位，不要编造虚假公司：\n\n${text}`;
    try {
      await navigator.clipboard.writeText(prompt);
      $("awResult").innerHTML = `<div class="aw-tips">提示词已复制，可粘贴到 DeepSeek/Kimi/豆包网页版。</div>`;
    } catch(e){}
  };

  async function realAI() {
    const key = $("awKey").value.trim();
    const url = $("awUrl").value.trim();
    const model = $("awModel").value.trim() || "deepseek-chat";
    const text = $("awText").value.trim();
    if (!key) {
      $("awResult").innerHTML = `<div class="aw-tips">未填 API Key，请用本地评估/优化，或复制提示词去网页版 AI。</div>`;
      return;
    }
    if (!text) return;
    $("awResult").innerHTML = `<div class="aw-tips">正在调用真 AI 评估...</div>`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: `请评估并优化这份简历，给出分数、问题和STAR优化后文本：\n${text}` }]
        })
      });
      const data = await res.json();
      const ans = data.choices?.[0]?.message?.content || "无返回";
      $("awResult").innerHTML = `<div class="aw-out">${ans}</div>`;
    } catch (e) {
      $("awResult").innerHTML = `<div class="aw-tips">调用失败（可能跨域/额度/Key），请用本地评估或网页版 AI。</div>`;
    }
  }
  $("awReal").onclick = realAI;

  $("awSave").onclick = () => {
    localStorage.setItem("campus_ai_cfg", JSON.stringify({
      url: $("awUrl").value.trim(),
      key: $("awKey").value.trim(),
      model: $("awModel").value.trim()
    }));
    $("awResult").innerHTML = `<div class="aw-tips">API 配置已保存到本地浏览器。</div>`;
  };

  try {
    const cfg = JSON.parse(localStorage.getItem("campus_ai_cfg") || "{}");
    if (cfg.url) $("awUrl").value = cfg.url;
    if (cfg.key) $("awKey").value = cfg.key;
    if (cfg.model) $("awModel").value = cfg.model;
  } catch(e){}
})();
