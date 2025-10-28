import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {

  const [tasks, setTasks] = useState([]);
  const [inputTask, setInputTask] = useState("");
  const [dueDate, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const [selectedDate, setSelectedDate] = useState();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    const loadTasks = async () => {
      try{
        const storedTask = await AsyncStorage.getItem("tasks");
        if(storedTask){
          setTasks(JSON.parse(storedTask))
        }
      }catch(error){
        setTimeout(() => {
          alert("Error Loading Task")
        }, 3000);
      }
    } 
    
    loadTasks();
  },[])

 
 

 useEffect(() => {
   const saveTasks = async () => {
    try{
      await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
    }
    catch (error){
      setTimeout(() => {
        alert("Error Saving Tasks")
      }, 3000);
    }
   }; saveTasks();
 }, [tasks])

  

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  const selecteDueDate = (event, date) => {
    if (event.type === "dismissed") {
      setShow(false);
      return;
    }

    setSelectedDate(date);
    setShow(Platform.OS === "ios");
    setDate(date);
  };

  //started Editting
  const [editId, setEditId] = useState(null);
  const startEdit = (id) => {
    const taskToEdit = tasks.find((item) => item.id === id);
    if (!taskToEdit) return;

    setInputTask(taskToEdit.task);
    setDate(new Date(taskToEdit.date));
    setEditId(id);
  };


   //Adding new List
  const addNewList = () => {
    if (!inputTask.trim()) {
      return alert("Add a Task");
    }

    if(editId !== null){
      const updatedTask = tasks.map((item) => item.id === editId ? {...item, task: inputTask, date: dueDate.toDateString(), id: editId } : item
    );
      setTasks(updatedTask);
      setEditId(null);

    }
    else {
      const newTask = {
      id: tasks.length + 1,
      task: inputTask,
      date: dueDate.toDateString(),
   }

    setTasks([...tasks, newTask]);
  }
    setInputTask("");
  };


 //Deleting an Item
  const deleteItem = (id) => {
    const filteredTasks = tasks.filter((tasks) => tasks.id !== id);
    setTasks(filteredTasks);
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />

      <Text style={styles.header}>My Tasks</Text>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Task"
          placeholderTextColor="#aaa"
          style={styles.input}
          underlineColorAndroid="transparent"
          value={inputTask}
          onChangeText={setInputTask}
        />
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShow(true)}
        >
          <Text style={styles.dateText}> {dueDate.toDateString()} </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.addTask}>
        <TouchableOpacity style={[styles.addButton,
          { backgroundColor: editId ? "green" : "#007bff"}]} onPress={addNewList}
        
        >
          <Text style={styles.addText}>{editId ? "Update Task" : "Add Task"}</Text>
        </TouchableOpacity>
      </View>

      {show && (
        <DateTimePicker
          value={dueDate}
          mode="date"
          display="default"
          onChange={selecteDueDate}
        />
      )}

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
        renderItem={({ item }) => (
          <View style={styles.taskItem}>
            <View>
              <Text style={styles.taskText}>{item.task}</Text>
              <Text style={styles.taskDate}>{item.date}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => {
                  startEdit(item.id);
                }}
              >
                <Text style={styles.btnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteItem(item.id)}
              >
                <Text style={styles.btnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  header: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 25,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e1e1e",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 2,
    elevation: 2,
    color: "#aaa",
  },

  addTask: {
    marginTop: 0,
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 20,
    elevation: 2,
  },

  input: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 10,
    marginRight: 10,
    color: "#fff",
  },

  dateButton: {
    backgroundColor: "#444",
    borderRadius: 12,
    width: 100,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  dateText: {
    color: "#fff",
    fontSize: 12,
  },

  addButton: {
    backgroundColor: "#00bfff",
    width: 300,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 7,
  },

  addText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },

  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#1e1e1e",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },

  taskText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
    maxWidth: 150,
  },

  taskDate: {
    color: "#999",
    fontSize: 12,
    marginTop: 5,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
  },

  editButton: {
    backgroundColor: "#00b894",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 10,
  },

  deleteButton: {
    backgroundColor: "#d63031",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
