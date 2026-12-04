import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "vite";

test("worker task requests match the delivery contract", async (t) => {
  const server = await createServer({
    mode: "production",
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  t.after(() => server.close());

  const base = "/src/features/dashboard/features/delivery-worker/api";
  const api = await server.ssrLoadModule(base + "/worker-tasks.js");
  const { default: client } = await server.ssrLoadModule(
    "/src/lib/api/apiClient.js",
  );
  const { useAuthStore } = await server.ssrLoadModule(
    "/src/features/auth/store/authStore.js",
  );
  const token = "fixture-worker-token";
  useAuthStore.setState({ accessToken: token });

  const image = new Blob(["fixture"], { type: "image/webp" });
  const task = { id: "task-1", kind: "sale_pickup", taskStatus: "pending" };
  const page = { rows: [task], total: 1, page: 1, pages: 1, size: 10 };
  const filters = { page: 1, size: 10, q: "fixture", taskStatus: "pending" };
  const taskUrl = "/delivery/tasks/task-1";
  const calls = [];

  client.defaults.adapter = async (config) => {
    assert.equal(config.headers.get("Authorization"), "Bearer " + token);
    calls.push(config);
    const data =
      config.responseType === "blob"
        ? image
        : config.url === "/delivery/tasks"
          ? page
          : task;
    return {
      config,
      data,
      status: config.method === "post" ? 201 : 200,
      headers: {},
    };
  };

  const signal = new AbortController().signal;
  assert.deepEqual(await api.listWorkerTasks(filters, signal), page);
  assert.deepEqual(await api.getWorkerTask(task.id, signal), task);
  assert.equal(await api.getWorkerTaskImage(task.id, "image-1"), image);
  await api.performWorkerTask({ id: task.id, action: "start" });
  await api.performWorkerTask({
    id: task.id,
    action: "confirm-receipt",
    input: { finalPoints: "10.75", notes: "fixture" },
  });
  await api.performWorkerTask({
    id: task.id,
    action: "refuse-receipt",
    input: { reason: "fixture" },
  });
  await api.performWorkerTask({ id: task.id, action: "complete" });

  assert.deepEqual(
    calls.map(({ method, url }) => [method, url]),
    [
      ["get", "/delivery/tasks"],
      ["get", taskUrl],
      ["get", taskUrl + "/images/image-1"],
      ["post", taskUrl + "/start"],
      ["post", taskUrl + "/confirm-receipt"],
      ["post", taskUrl + "/refuse-receipt"],
      ["post", taskUrl + "/complete"],
    ],
  );
  assert.deepEqual(calls[0].params, filters);
  assert.equal(calls[0].signal, signal);
  assert.equal(calls[1].signal, signal);
  assert.equal(calls[2].responseType, "blob");
  assert.equal(calls[3].data, undefined);
  assert.deepEqual(JSON.parse(calls[4].data), {
    finalPoints: "10.75",
    notes: "fixture",
  });
  assert.deepEqual(JSON.parse(calls[5].data), { reason: "fixture" });
  assert.equal(calls[6].data, undefined);

  let attempts = 0;
  client.defaults.adapter = async (config) => {
    attempts++;
    throw Object.assign(new Error("Conflict"), {
      config,
      response: {
        status: 409,
        data: { message: { message: "Task already started" } },
      },
    });
  };
  await assert.rejects(
    api.performWorkerTask({ id: task.id, action: "start" }),
    {
      status: 409,
      message: "Task already started",
    },
  );
  assert.equal(attempts, 1);
});
