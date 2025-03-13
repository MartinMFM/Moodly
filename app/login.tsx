import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // Estado para mostrar/ocultar contraseña
  const navigation = useNavigation();
  const router = useRouter();

  const handleSubmit = () => {};

  const toggleShowPassword = () => {
    setShowPassword(!showPassword); // Alternar entre mostrar y ocultar contraseña
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push("/")}
      >
        <FontAwesome name="arrow-left" size={24} color="black" />
      </TouchableOpacity>
      <Text style={styles.title}>Acceder a su cuenta</Text>

      <Text style={styles.label}>Correo electrónico</Text>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder=""
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <FontAwesome name="check" size={20} color="gray" style={styles.icon} />
      </View>

      <Text style={styles.label}>Contraseña</Text>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder=""
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword} // Mostrar u ocultar contraseña
          style={styles.input}
        />
        <TouchableOpacity onPress={toggleShowPassword} style={styles.icon}>
          <FontAwesome
            name={showPassword ? "eye-slash" : "eye"} // Cambiar ícono según el estado
            size={20}
            color="gray"
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Iniciar Sesión</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.googleButton}>
        <FontAwesome name="google" size={20} color="black" />
        <Text style={styles.googleButtonText}>Iniciar sesión con Google</Text>
      </TouchableOpacity>

      <TouchableOpacity
      // onPress={() => router.push("/register")}
      >
        <Text style={styles.linkText}>¿No tienes una cuenta? Regístrate</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#8489e8",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#000",
  },
  label: {
    alignSelf: "flex-start",
    marginBottom: 5,
    fontSize: 16,
    color: "#000",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "white",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  icon: {
    marginLeft: 10,
  },
  button: {
    width: "100%",
    backgroundColor: "#0035c8",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
  },
  googleButtonText: {
    marginLeft: 10,
    fontSize: 16,
    color: "#000",
  },
  linkText: {
    color: "#0035c8",
    fontWeight: "bold",
    marginTop: 10,
  },
});

export default Login;
