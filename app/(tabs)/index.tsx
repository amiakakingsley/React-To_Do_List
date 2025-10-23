import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import {
  Button,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const [task2, setTask] = useState("");
  const [dueDate, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const [selectedDate, setSelectedDate] = useState();

  const [todo, setTodo] = useState([
    { id: 1, task: "wash some cloths", date: new Date().toDateString() },
    { id: 2, task: "go for body workout", date: new Date().toDateString() },
  ]);

  const [editId, setEditId] = useState(null); // Track editing state

  // 📅 Handle Date Selection
  const selectDueDate = (event, date) => {
    if (event.type === "dismissed") {
      setShow(false);
      return;
    }
    setSelectedDate(date);
    setShow(Platform.OS === "ios");
    setDate(date);
  };

  // ➕ or ✏️ Add / Update Task
  function addTask() {
    if (!task2.trim()) {
      return alert("Add a task");
    }

    if (editId !== null) {
      // ✏️ Update existing task
      const updatedTodos = todo.map((item) =>
        item.id === editId
          ? { ...item, task: task2, date: dueDate.toDateString() }
          : item
      );
      setTodo(updatedTodos);
      setEditId(null);
    } else {
      // ➕ Add new task
      const newTask = {
        id: Date.now(),
        task: task2,
        date: dueDate.toDateString(),
      };
      setTodo([...todo, newTask]);
    }

    setTask("");
  }

  // 🗑️ Delete a Task
  function deleteTask(id) {
    const updateTodoList = todo.filter((item) => item.id !== id);
    setTodo(updateTodoList);
  }

  // ✏️ Start Editing a Task
  function startEdit(id) {
    const taskToEdit = todo.find((item) => item.id === id);
    if (!taskToEdit) return;

    setTask(taskToEdit.task);
    setDate(new Date(taskToEdit.date));
    setEditId(id);
  }

  return (
    <View style={style.Body}>
      <Text style={style.Title}>To-Do List</Text>

      <View style={style.taskRow}>
        <Text style={style.Option}>
          {editId ? "Edit Task" : "Add Task"}
        </Text>

        <View style={style.inputElements}>
          <TextInput
            style={style.input}
            placeholder="Enter a task"
            value={task2}
            onChangeText={setTask}
          />
          <Button
            title={dueDate.toDateString()}
            onPress={() => setShow(true)}
          />
        </View>

        <TouchableOpacity
          style={[
            style.submitBtn,
            { backgroundColor: editId ? "green" : "#007bff" },
          ]}
          onPress={addTask}
        >
          <Text style={style.submitText}>
            {editId ? "Update Task" : "Add Task"}
          </Text>
        </TouchableOpacity>
      </View>

      {show && (
        <DateTimePicker
          value={dueDate}
          mode="date"
          display="default"
          onChange={selectDueDate}
        />
      )}

      <View style={style.displayTask}>
        <Text style={style.Option}>Tasks</Text>

        <FlatList
          data={todo}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={style.todoList}>
              <Text>
                {item.id}. {item.task} — {item.date}
              </Text>
              <View style={style.taskButtons}>
                <Button
                  color={"green"}
                  title="Edit"
                  onPress={() => startEdit(item.id)}
                />
                <Button
                  color={"red"}
                  title="Delete"
                  onPress={() => deleteTask(item.id)}
                />
              </View>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const style = StyleSheet.create({
  Body: {
    flex: 1,
    alignItems: "center",
    maxWidth: 700,
    paddingTop: 40,
  },

  displayTask: {
    margin: 25,
    borderWidth: 2,
    borderColor: "black",
    borderRadius: 10,
    padding: 15,
    width: "90%",
  },

  todoList: {
    margin: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
  },

  taskButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  submitBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    width: 170,
    height: 40,
    justifyContent: "center",
    alignSelf: "center",
  },

  submitText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },

  taskRow: {
    flexDirection: "column",
    alignContent: "space-evenly",
  },

  inputElements: {
    flexDirection: "row",
    alignItems: "center",
    margin: 5,
  },

  Title: {
    textAlign: "center",
    marginTop: 20,
    marginBottom: 10,
    fontSize: 30,
    fontWeight: "bold",
    color: "black",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    width: 200,
    marginRight: 5,
  },

  Option: {
    fontSize: 18,
    margin: 20,
    textAlign: "center",
    fontWeight: "600",
  },
});
