const targets = [
  {
    label: "HTTPS IP / no-cors",
    url: "https://172.16.172.207/dashboard/qiti/embed/",
    mode: "no-cors",
  },
  {
    label: "HTTPS IP / cors",
    url: "https://172.16.172.207/dashboard/qiti/embed/",
    mode: "cors",
  },
  {
    label: "HTTPS 域名 / no-cors",
    url: "https://ul1.gtmc.com.cn/dashboard/qiti/embed/",
    mode: "no-cors",
  },
  {
    label: "HTTP IP / no-cors",
    url: "http://172.16.172.207/dashboard/qiti/embed/",
    mode: "no-cors",
  },
];

const result = document.querySelector("#result");
const runButton = document.querySelector("#run");

async function probe(target) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);

  try {
    const response = await fetch(target.url, {
      mode: target.mode,
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    });

    return {
      label: target.label,
      url: target.url,
      ok: response.ok,
      status: response.status,
      type: response.type,
      result: "请求完成",
    };
  } catch (error) {
    return {
      label: target.label,
      url: target.url,
      ok: false,
      error: error.name,
      message: error.message,
    };
  } finally {
    clearTimeout(timer);
  }
}

runButton.addEventListener("click", async () => {
  runButton.disabled = true;
  result.textContent = "正在测试...";

  const results = [];
  for (const target of targets) {
    results.push(await probe(target));
  }

  result.textContent = JSON.stringify(results, null, 2);
  runButton.disabled = false;
  runButton.textContent = "重新测试";
});
