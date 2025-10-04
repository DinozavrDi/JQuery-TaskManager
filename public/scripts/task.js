import store from "./store.js";

export function loadTaskTemplate() {
  function createTask({
    value,
    expiredDate,
    title,
    _id,
    tasksBlock,
    completeProgress,
    creationDate,
  }) {
    $.get("/templates/task.html", function (html) {
      const $html = $(html);
      const $template = $html.filter("#task-template");
      const $clone = $template.contents().clone();

      const options = { month: "short", day: "numeric" };
      const formattedExp = new Date(expiredDate).toLocaleDateString(
        "en-US",
        options
      );
      const formattedCrt = new Date(creationDate).toLocaleDateString(
        "en-US",
        options
      );

      $clone.find(".content").text(value);
      $clone.find(".date").text(formattedExp);
      $clone.find(".created-at").text(formattedCrt);
      $clone.find(".title").text(title);
      $clone.find(".task-progress").text(`${completeProgress}%`);
      $clone.attr("data-id", _id);
      $clone.css("--task-progress-bar-width", `${completeProgress}%`);
      tasksBlock.append($clone);
    });
  }

  return { createTask };
}

export function taskInit() {
  // Открыть меню задачи
  $(document).on("click", ".more", function (e) {
    e.stopPropagation();
    const hiddenBox = $(this).siblings(".hidden-box");
    $(".hidden-box").not(hiddenBox).hide();
    hiddenBox.css("display", "flex");
  });

  // Закрыть меню задачи
  $(document).on("click", function (e) {
    if (!$(e.target).closest(".more, .hidden-box").length) {
      console.log(5);
      $(".hidden-box").hide();
    }
  });

  // Открыть меню удаления задачи
  $(document).on("click", ".delete-btn", function (e) {
    e.stopPropagation();
    const hiddenBox = $("#confirm-modal-block");
    hiddenBox.css("display", "flex");
  });

  // Удалить задачу
  $(document).on("click", ".delete-btn", async function (e) {
    e.stopPropagation();

    const stages = store.getStages();
    const taskID = $(this).parent().parent().parent().attr("data-id");

    store.setDeleteID(taskID);
  });
}
