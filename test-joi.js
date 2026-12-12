const { createTaskSchema } = require("./src/schemas/task.schema");
console.log(
  createTaskSchema.validate({ title: "Hihu" }, { abortEarly: false }).error
    ?.message,
);
