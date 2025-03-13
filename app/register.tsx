import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "./utils/supabase";

const Register: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  const handleRegister = async () => {
    try {
      if (!name || !email || !password) {
        setErrorMessage("Todos los campos son obligatorios.");
        return;
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setErrorMessage("El formato del correo electrónico no es válido.");
        return;
      }

      // Registrar al usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        if (authError.message.includes("User already registered")) {
          setErrorMessage("El usuario ya está registrado.");
        } else if (authError.message.includes("invalid email")) {
          setErrorMessage("El correo electrónico no es válido.");
        } else if (authError.message.includes("password is required")) {
          setErrorMessage("La contraseña es obligatoria.");
        } else if (
          authError.message.includes("Password should be at least 6 characters")
        ) {
          setErrorMessage("La contraseña debe tener al menos 6 caracteres.");
        } else {
          setErrorMessage(authError.message);
        }
        return;
      }

      // Guardar el nombre del usuario en la BD
      if (authData.user) {
        const { error: profileError } = await supabase
          .from("usuarios")
          .insert([{ id: authData.user.id, nombre: name, email }]);

        if (profileError) {
          setErrorMessage("Error al guardar el perfil del usuario.");
          console.error("Error saving profile:", profileError);
          return;
        }

        console.log("User signed up and profile saved:", authData.user);
        setErrorMessage("");
        router.push("/inicio");
      }
    } catch (error: any) {
      setErrorMessage(error.message);
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push("/")}
      >
        <FontAwesome name="arrow-left" size={24} color="black" />
      </TouchableOpacity>
      <Text style={styles.title}>Registrarse</Text>
      <TextInput
        placeholder="Nombre"
        placeholderTextColor="gray"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Correo electrónico"
        placeholderTextColor="gray"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Contraseña"
          placeholderTextColor="gray"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={styles.passwordInput}
        />
        <TouchableOpacity onPress={toggleShowPassword} style={styles.eyeIcon}>
          <FontAwesome
            name={showPassword ? "eye-slash" : "eye"}
            size={20}
            color="gray"
          />
        </TouchableOpacity>
      </View>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Registrarse</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.googleButton}>
        <FontAwesome name="google" size={20} color="black" />
        <Text style={styles.googleButtonText}>Registrarse con Google</Text>
      </TouchableOpacity>
      <Text style={styles.accountText}>
        ¿Ya tienes una cuenta?{" "}
        <Text style={styles.linkTextLg} onPress={() => router.push("/login")}>
          Inicia sesión
        </Text>
      </Text>
      <Text style={styles.termsText}>
        Al continuar, acepta nuestras{" "}
        <Text style={styles.linkText}>Condiciones de servicio</Text> y{" "}
        <Text style={styles.linkText}>Política de privacidad</Text>
      </Text>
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
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#000",
  },
  input: {
    width: "100%",
    height: 50,
    fontSize: 16,
    backgroundColor: "white",
    borderRadius: 10,
    color: "black",
    paddingHorizontal: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 15,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    backgroundColor: "white",
    borderRadius: 10,
    color: "black",
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  eyeIcon: {
    position: "absolute",
    right: 10,
    padding: 10,
  },
  button: {
    width: "100%",
    backgroundColor: "#0035c8",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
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
  termsText: {
    marginTop: 15,
    fontSize: 12,
    textAlign: "center",
    color: "#000",
  },
  linkText: {
    color: "#00c853",
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    fontSize: 14,
    marginBottom: 10,
    textAlign: "center",
  },
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
    color: "#000",
  },
  accountText: {
    fontSize: 16,
    color: "#000",
    marginTop: 5,
    textAlign: "center",
  },
  linkTextLg: {
    color: "#00c853",
    fontWeight: "bold",
  },
});

export default Register;
