const store = {
  state: {
    stages: [],
    currentEditTask: null,
    deleteID: null,
  },
  listeners: [],

  setStages(newStages) {
    this.state.stages = newStages;
    this.notify();
  },

  setDeleteID(id) {
    this.state.deleteID = id;
  },

  getDeleteID() {
    return this.state.deleteID;
  },

  setCurrentEditTask(task) {
    this.state.currentEditTask = task;
  },

  deleteTask(id) {
    this.state.stages.forEach((stage) => {
      stage.tasks = stage.tasks.filter((t) => t._id !== id);
    });
  },

  getTask(id) {
    return this.state.stages
      .flatMap((stage) => stage.tasks)
      .find((task) => task._id === id);
  },

  getCurrentEditTask() {
    return this.state.currentEditTask;
  },

  getTasks() {
    return this.state.stages.reduce(
      (acc, stage) => [...acc, ...stage.tasks],
      []
    );
  },

  getStages() {
    return this.state.stages;
  },

  subscribe(listener) {
    this.listeners.push(listener);
    listener(this.state);
  },

  notify() {
    this.listeners.forEach((fn) => fn(this.state));
  },
};

export default store;
