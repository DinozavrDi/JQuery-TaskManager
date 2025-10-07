import store from "./store.js";

export function loadCreateModalTemplate(blockID) {
  const block = $("#" + blockID);

  function createCreateModal() {
    $.get("/templates/create-modal.html", function (html) {
      const $html = $(html);
      const $template = $html.filter("#create-modal-template");
      const $clone = $template.contents().clone();
      // const $select = $clone.find("select");
      // $select.empty();
      // store.getStages().forEach((stage) => {
      //   const $opt = $("<option>").val(stage._id).text(stage.name);
      //   $select.append($opt);
      // });
      block.append($clone);
    });
  }

  return { createCreateModal };
}

export function createModalInit() {
  // Открыть модаль

  $(document).on("click", ".create-task-btn", function (e) {
    console.log(125);
    e.stopPropagation();
    const hiddenBox = $(".create-modal-block");
    console.log(hiddenBox);
    hiddenBox.css("display", "flex");
  });

  //  Закрыть модаль при клике вне
  $(document).on("click", function (e) {
    if ($(e.target).closest(".modal-inner").length) return;
    $(".create-modal-block").hide();
  });

  // Закрыть модаль по кнопке
  $(document).on("click", ".cancel-btn, .modal-cancel-btn", function (e) {
    e.stopPropagation();
    $(".create-modal-block").hide();
  });

  // Сабмит формы модали
  $(document).on("submit", ".create-modal-body", async function (e) {
    e.preventDefault();
    e.stopPropagation();

    const $form = $(this);
    const create = {
      title: $form.find("#task-title").val().trim(),
      value: $form.find("#task-description").val().trim(),
      expiredDate: new Date($form.find("input[type='date']").val()).getTime(),
      // stage: $form.find("select").val(),
    };

    console.log("create", create);

    try {
      const response = await fetch("/api/v1/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(create),
      });

      if (!response.ok) {
        throw new Error(`Ошибка: ${response.status} ${response.statusText}`);
      }

      const json = await response.json();
      const newTask = json.task;
      console.log("newTask", newTask);
      const stage = store.getStages().find((s) => s._id === newTask.stage);
      if (!stage) throw new Error("Стадия не найдена в store");

      const newStage = {
        ...stage,
        tasks: [...stage.tasks, newTask],
      };

      const newStages = store
        .getStages()
        .map((s) => (s._id === newStage._id ? newStage : s));

      store.setStages(newStages);
      store.setCurrentEditTask(null);

      $(".create-modal-block").hide();
      $form.trigger("reset");
    } catch (err) {
      console.error("Ошибка при создании задачи:", err);
      alert("Не удалось создать задачу");
    }
  });
}
