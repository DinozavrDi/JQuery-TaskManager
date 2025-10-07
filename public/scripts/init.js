import store from "./store.js";
import { taskInit } from "./task.js";
import { stageInit } from "./stage.js";
import { modalInit } from "./modal.js";
import { confirmModalInit } from "./confirm-modal.js";
import { createModalInit } from "./create-modal.js";

export async function init() {
  // Загрузка задач и стадии в хранилище
  const stagesRes = await fetch("/api/v1/stages");
  if (!stagesRes.ok) throw new Error("Network response was not ok");
  const stagesData = await stagesRes.json();

  const tasksRes = await fetch("/api/v1/tasks");
  if (!tasksRes.ok) throw new Error("Network response was not ok");
  const tasksData = await tasksRes.json();

  const newStages = stagesData.stages.map((stage) => {
    console.log("stage:", stage);
    return {
      ...stage,
      tasks: tasksData.tasks.filter((task) => task.stage === stage._id),
    };
  });

  store.setStages(newStages);

  // Загрузка шаблонов задач и стадий
  taskInit();
  modalInit();
  stageInit();
  createModalInit();
  confirmModalInit();
}
