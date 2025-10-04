import store from "./store.js";

export function loadModalTemplate(blockID) {
  const block = $("#" + blockID);

  function createModal() {
    block.empty();
    $.get("/templates/modal.html", function (html) {
      const $html = $(html);
      const $template = $html.filter("#modal-template");
      const $clone = $template.contents().clone();
      block.append($clone);
    });
  }

  return { createModal };
}

export function modalInit() {
  // Открыть модаль
  $(document).on("click", ".edit-btn", function (e) {
    e.stopPropagation();
    const taskID = $(this).parent().parent().parent().attr("data-id");
    const currentTask = store.getTask(taskID);

    store.setCurrentEditTask(currentTask);

    $.get("/templates/modal.html", function (html) {
      const $html = $(html);
      const $template = $html.filter("#modal-template");
      const $clone = $template.contents().clone();

      $clone.find("#task-title").val(currentTask.title ?? "");
      $clone.find("#task-description").val(currentTask.value ?? "");
      if (currentTask.expiredDate) {
        const date = new Date(currentTask.expiredDate);
        $clone.find("input[type=date]").val(date.toISOString().split("T")[0]);
      }
      $clone.find("#task-value").val(currentTask.completeProgress);

      const $select = $clone.find("select");
      $select.empty();
      store.getStages().forEach((stage) => {
        const $opt = $("<option>").val(stage._id).text(stage.name);
        if (stage._id === currentTask.stage) $opt.attr("selected", true);
        $select.append($opt);
      });

      const $modal = $("#modal");
      $clone.css("display", "flex");
      $modal.empty();
      console.log($clone);
      $modal.append($clone);
    });

    $(".hidden-box").hide();
  });

  // Закрыть модаль при клике вне
  $(document).on("click", function (e) {
    console.log(2);
    const $modal = $(".modal-block");
    if ($(e.target).closest(".modal-inner, .edit-btn").length) return;
    $modal.hide();
  });

  // Закрыть модаль по кнопке
  $(document).on(
    "click",
    ".cancel-btn, .modal-cancel-btn, .fa-xmark",
    function (e) {
      console.log(3);
      e.stopPropagation();
      $(".modal-block").hide();
      store.setCurrentEditTask(null);
    }
  );

  // Сабмит формы модали
  $(document).on("submit", ".modal-body", async function (e) {
    e.preventDefault();
    e.stopPropagation();
    const $form = $(this);
    const updates = {
      title: $form.find("#task-title").val(),
      value: $form.find("#task-description").val(),
      expiredDate: $form.find("input[type='date']").val(),
      stage: $form.find("select").val(),
      completeProgress: parseInt($form.find("#task-value").val(), 10) || 0,
    };

    const cur = store.getCurrentEditTask();

    const response = await fetch(`/api/v1/tasks/${cur._id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error(response.statusText);
    }

    const stage = store
      .getStages()
      .find((s) => s._id === cur.stage || s.id === cur.stage);

    let newStage = null;
    let newStages = null;

    if (cur.stage == updates.stage) {
      newStage = {
        ...stage,
        tasks: stage.tasks.map((task) =>
          task._id === cur._id ? { ...task, ...updates } : task
        ),
      };

      newStages = store
        .getStages()
        .map((s) => (s._id === cur.stage ? (s = newStage) : s));
    } else {
      const stages = store.getStages();

      const oldStage = {
        ...stage,
        tasks: stage.tasks.filter((t) => t._id !== cur._id),
      };

      const targetStage = stages.find(
        (s) => s._id === updates.stage || s.id === updates.stage
      );

      const newTargetStage = {
        ...targetStage,
        tasks: [...targetStage.tasks, { ...cur, ...updates }],
      };

      newStages = stages.map((s) => {
        if (s._id === stage._id) return oldStage;
        if (s._id === targetStage._id) return newTargetStage;
        return s;
      });
    }

    store.setStages(newStages);
    $(".modal-block").hide();
    store.setCurrentEditTask(null);
  });
}
