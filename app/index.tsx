import { useEffect } from "react";
import { useRouter } from "expo-router";
import { Image, SafeAreaView, Text, TouchableOpacity } from "react-native";
import { supabase } from "./utils/supabase"; // Asegúrate de importar supabase

export default function Index() {
  const router = useRouter();

  // Verificar el estado de autenticación al cargar la pantalla
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        // Si hay una sesión activa, redirige al usuario a la pantalla de inicio
        router.push("/inicio");
      }
    };

    checkSession();

    // Escuchar cambios en el estado de autenticación
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session) {
          // Si el usuario inicia sesión, redirige a la pantalla de inicio
          router.push("/inicio");
        }
      }
    );

    // Limpiar el listener al desmontar el componente
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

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
      {/* <Image
        style={{
          width: 200,
          height: 200,
          resizeMode: "contain",
          marginBottom: 30,
        }}
        source={require("./assets/")}
      /> */}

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

      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text style={{ fontSize: 16, color: "black" }}>
          Ya tienes una cuenta?{" "}
          <Text style={{ fontWeight: "bold" }}>Inicia sesión</Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
