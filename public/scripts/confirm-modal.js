import store from "./store.js";

export function loadConfirmModalTemplate(blockID) {
  const block = $("#" + blockID);

  function createConfirmModal() {
    $.get("/templates/confirm-modal.html", function (html) {
      const $html = $(html);
      const $template = $html.filter("#confirm-modal-template");
      const $clone = $template.contents().clone();
      block.append($clone);
    });
  }

  return { createConfirmModal };
}

export function confirmModalInit() {
  // Закрыть модаль при клике вне
  $(document).on("click", function (e) {
    console.log(2);
    const $modal = $(".confirm-modal-block");
    if ($(e.target).closest(".modal-inner, .edit-btn").length) return;
    $modal.hide();
  });

  // Закрыть модаль по кнопке
  $(document).on(
    "click",
    ".cancel-btn, .confirm-modal-cancel-btn, .fa-xmark",
    function (e) {
      console.log(3);
      e.stopPropagation();
      $(".modal-block").hide();
      store.setCurrentEditTask(null);
    }
  );

  //   Подтвердить удаление
  $(document).on("click", ".confirm-btn", async function (e) {
    const stages = store.getStages();
    const deleteID = store.getDeleteID();

    const newStage = stages.map((stage) => {
      return {
        ...stage,
        tasks: stage.tasks.filter((task) => task._id !== deleteID),
      };
    });

    const response = await fetch(`/api/v1/tasks/${deleteID}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    store.deleteTask(deleteID);
    store.setStages(newStage);

    $("#confirm-modal-block").hide();
    store.setCurrentEditTask(null);
  });
}
