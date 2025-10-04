import store from "./store.js";

export function loadTrackerTemplate(blockID) {
  const $block = $("#" + blockID);
  let $trackerTemplate = null;

  function render() {
    $block.empty();

    const tasks = store.getTasks();

    const $clone = $trackerTemplate.clone();
    const $trackerCount = $clone.find(".tracker-count");

    const fullPercent = tasks.reduce((acc, t) => acc + t.completeProgress, 0);
    const percent = Math.round(fullPercent / tasks.length);

    $clone.css("--tracker-width", `${percent}%`);

    console.log(
      "fullPercent",
      fullPercent,
      "percent",
      percent,
      "tasks",
      tasks.length
    );

    const doneCount = tasks.filter((t) => t.completeProgress >= 100).length;

    $trackerCount.text(`${doneCount}/${tasks.length}`);
    $block.append($clone);
  }

  function createTracker() {
    $.get("/templates/tracker.html", function (html) {
      const $html = $(html);
      $trackerTemplate = $html.filter("#tracker-template").contents();

      store.subscribe(() => {
        render();
      });
    });
  }

  return { createTracker };
}
