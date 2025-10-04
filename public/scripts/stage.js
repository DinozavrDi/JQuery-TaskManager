import { loadTaskTemplate } from "./task.js";
import store from "./store.js";

export function loadStageTemplate(appID) {
  const $app = $("#" + appID);
  const { createTask } = loadTaskTemplate();

  let $stageTemplate = null;

  function render(stage) {
    const $clone = $stageTemplate.clone();

    $clone.find(".stage-title").text(stage.name);
    $clone.attr("data-id", stage._id);

    const $tasksContainer = $clone.find(".tasks");
    stage.tasks.forEach((task) => {
      createTask({
        ...task,
        tasksBlock: $tasksContainer,
      });
    });

    $app.append($clone);
  }

  function createStage() {
    $.get("/templates/stage.html", function (html) {
      const $html = $(html);
      $stageTemplate = $html.filter("#stage-template").contents();

      store.subscribe((state) => {
        $app.empty();
        state.stages.forEach(render);
      });
    });
  }

  return { createStage };
}

export function stageInit() {
  // Фильтрация
  $(document).on("click", ".filter-btn", function (e) {
    e.preventDefault();

    const $btn = $(this);
    const sortBy = $btn.data("value");
    const $stageBlock = $btn.closest(".stage-block");
    const stageId = $stageBlock.attr("data-id");

    const stages = store.getStages();
    const stage = stages.find((s) => s._id === stageId);

    if (!stage) return;

    let sortedTasks = [...stage.tasks];

    switch (sortBy) {
      case "created":
        sortedTasks.sort(
          (a, b) => new Date(a.creationDate) - new Date(b.creationDate)
        );
        break;
      case "expired":
        sortedTasks.sort(
          (a, b) => new Date(a.expiredDate) - new Date(b.expiredDate)
        );
        break;
      case "name":
        sortedTasks.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    const newStage = { ...stage, tasks: sortedTasks };
    const newStages = stages.map((s) => (s._id === stageId ? newStage : s));
    store.setStages(newStages);
  });

  // Открыть меню фильтров
  $(document).on("click", ".more-filters", function (e) {
    e.stopPropagation();

    console.log(11);
    const hiddenBox = $(this).siblings(".stage-hidden-box");
    $(".stage-hidden-box").not(hiddenBox).hide();
    hiddenBox.css("display", "flex");
  });

  // Скрыть меню фильтров
  $(document).on("click", function (e) {
    if (!$(e.target).closest(".more-filters", ".stage-hidden-box").length) {
      $(".stage-hidden-box").hide();
    }
  });
}
