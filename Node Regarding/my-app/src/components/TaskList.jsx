function TaskList() {
    const tasks = [
        {
            id: 1,
            name: "Task 1",
            message: "Task 1 is shown",
            age: 20,
        },
        {
            id: 2,
            name: "Task 2",
            message: "Task 2 is shown",
            age: 30,
        },
        {
            id: 3,
            name: "Task 3",
            message: "Task 3 is shown",
            age: 25,
        },
    ]

    return (
        <>
            {tasks.map((task) => (
                <li key={task.id}>
                    <h2>{task.name}</h2>
                    <p>{task.message}</p>
                    <p>Age: {task.age}</p>
                </li>
            ))}
        </>
    )
}

export default TaskList