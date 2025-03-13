import { useRouter } from "expo-router";
import {
  Image,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const router = useRouter();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#8489e8",
      }}
    >
      <Text style={{ fontSize: 28, fontWeight: "bold", marginBottom: 20 }}>
        Bienvenido
      </Text>

      {/* Imagen del logo */}
      <Image
        style={{
          width: 200,
          height: 200,
          resizeMode: "contain",
          marginBottom: 30,
        }}
      />

      {/* Botón Comenzar */}
      <TouchableOpacity
        onPress={() => router.push("/register")}
        style={{
          backgroundColor: "blue",
          paddingVertical: 15,
          paddingHorizontal: 50,
          borderRadius: 10,
          marginBottom: 20,
        }}
      >
        <Text style={{ color: "white", fontSize: 18, fontWeight: "bold" }}>
          Comenzar
        </Text>
      </TouchableOpacity>

      {/* Link para ir a Login */}
      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text style={{ fontSize: 16, color: "black" }}>
          Ya tienes una cuenta?{" "}
          <Text style={{ fontWeight: "bold" }}>Inicia sesión</Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
