import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Formik, FormikHelpers } from "formik";
import * as Yup from "yup";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../data/firebaseConfig"; 

// ---------- Types ---------- //
type SignInValues = {
  email: string;
  password: string;
};

// ---------- Validation ---------- //
const signInValidation = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Min 6 characters")
    .required("Password is required"),
});

export default function SignInScreen() {
  const router = useRouter();

  const [remember, setRemember] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (
    values: SignInValues,
    _helpers: FormikHelpers<SignInValues>
  ) => {
    try {
      setIsLoading(true);
      setFirebaseError(null);
      setSuccessMessage("");

      const userCred = await signInWithEmailAndPassword(
        auth,
        values.email.trim(),
        values.password
      );

      console.log("Signed in as:", userCred.user.uid);
      setSuccessMessage("✅ Signed in successfully!");

      // go to HOME page inside (tabs) after sign in //
      setTimeout(() => {
        router.replace("/(tabs)/home");
      }, 1200);
    } catch (err: any) {
      console.log("Sign-in error:", err);
      setFirebaseError(
        err?.message || "Sign in failed. Please check your credentials."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Cultural Beats</Text>
        <Text style={styles.subtitle}>
          Log in to start exploring and mixing cultural beats.
        </Text>

        <Formik<SignInValues>
          initialValues={{ email: "", password: "" }}
          validationSchema={signInValidation}
          onSubmit={handleLogin}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
          }) => (
            <>
              {/* EMAIL */}
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="#999"
                value={values.email}
                onChangeText={handleChange("email")}
                onBlur={handleBlur("email")}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {touched.email && errors.email ? (
                <Text style={styles.error}>{errors.email}</Text>
              ) : (
                <Text style={styles.helper}>
                  Use the same email you used during sign-up.
                </Text>
              )}

              {/* PASSWORD */}
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry
                value={values.password}
                onChangeText={handleChange("password")}
                onBlur={handleBlur("password")}
              />
              {touched.password && errors.password ? (
                <Text style={styles.error}>{errors.password}</Text>
              ) : (
                <Text style={styles.helper}>
                  Your Cultural Beats account password.
                </Text>
              )}

              {/* Remember + Forgot password */}
              <View style={styles.row}>
                <TouchableOpacity onPress={() => setRemember(!remember)}>
                  <Text style={styles.remember}>
                    {remember ? "☑" : "☐"} Remember me
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    alert("Forgot password coming soon!");
                  }}
                >
                  <Text style={styles.link}>Forgot password?</Text>
                </TouchableOpacity>
              </View>

              {/* Firebase error */}
              {firebaseError && (
                <Text style={styles.errorCenter}>{firebaseError}</Text>
              )}

              {/* Sign In button */}
              <TouchableOpacity
                style={[
                  styles.button,
                  isLoading && { opacity: 0.7 },
                ]}
                onPress={handleSubmit as any}
                disabled={isLoading}
              >
                <Text style={styles.buttonText}>
                  {isLoading ? "Signing In..." : "Sign In"}
                </Text>
              </TouchableOpacity>

              {/* Success message */}
              {successMessage !== "" && (
                <Text style={styles.success}>{successMessage}</Text>
              )}

              {/* Create account link that lead to Sign Up page */}
              <View style={styles.footerRow}>
                <Text style={styles.footerText}>
                  Don’t have an account?
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/(tabs)/sign-up")}
                >
                  <Text style={styles.footerLink}> Create account</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Formik>
      </View>
    </View>
  );
}

// ---------- STYLES  ---------- //
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050816",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: "#0c0f1c",
    padding: 25,
    borderRadius: 28,
    shadowColor: "#000",
    shadowOpacity: 0.9,
    shadowRadius: 60,
    shadowOffset: { width: 0, height: 26 },
  },
  title: {
    textAlign: "center",
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    textAlign: "center",
    color: "#a5a5a5",
    fontSize: 14,
    marginBottom: 20,
  },
  label: {
    marginTop: 14,
    marginBottom: 6,
    fontSize: 13,
    color: "#00d8cc",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#272e3f",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#f5f5f5",
    fontSize: 14,
  },
  helper: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
  },
  error: {
    fontSize: 12,
    color: "#ff6b6b",
    marginTop: 4,
  },
  errorCenter: {
    fontSize: 13,
    color: "#ff6b6b",
    marginTop: 8,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginTop: 12,
  },
  remember: {
    color: "#ddd",
    fontSize: 13,
  },
  link: {
    color: "#00d8cc",
    fontSize: 13,
  },
  button: {
    width: "100%",
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: "#ff9f43",
  },
  buttonText: {
    color: "#111827",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
  },
  success: {
    marginTop: 12,
    color: "#22c55e",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "600",
  },
  footerRow: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    color: "#e5e7eb",
    fontSize: 13,
  },
  footerLink: {
    color: "#00d8cc",
    fontSize: 13,
    fontWeight: "bold",
  },
});
