import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Formik, FormikHelpers } from "formik";
import * as Yup from "yup";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../data/firebaseConfig";

// ---------- types ---------- //
type SignUpValues = {
  name: string;
  email: string;
  username: string;
  password: string;
  confirm: string;
};

// ---------- validation ---------- //
const signUpValidation = Yup.object().shape({
  name: Yup.string().min(2, "Too short").required("Full name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  username: Yup.string().min(3, "Min 3 characters").required("Username is required"),
  password: Yup.string()
    .min(6, "Minimum 6 characters")
    .required("Password is required"),
  confirm: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

export default function SignUpScreen() {
  const router = useRouter();

  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (
    values: SignUpValues,
    helpers: FormikHelpers<SignUpValues>
  ) => {
    const { setSubmitting } = helpers;
    const trimmedEmail = values.email.trim();

    try {
      setIsLoading(true);
      setFirebaseError(null);
      setSuccessMessage("");

      //  Create user in Firebase Auth //
      const userCred = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        values.password
      );
      const user = userCred.user;
      console.log("User created:", user.uid);

      //  Save extra info in Firestore //
      await setDoc(doc(db, "users", user.uid), {
        fullName: values.name,
        email: trimmedEmail,
        username: values.username,
        createdAt: serverTimestamp(),
      });
      console.log("Your info saved");

      setSuccessMessage("🎉 Account created successfully!");

      // small delay so user can see the message, then go to HOME //
      setTimeout(() => {
        router.replace("/(tabs)/home");
      }, 1200);
    } catch (err: any) {
      console.log("Sign-up error:", err);
      setFirebaseError(
        err?.message || "Something went wrong. Please try again."
      );
      Alert.alert(
        "Sign Up Failed",
        err?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
      setSubmitting(false);
    }
  };

  const handleSignInPress = () => {
    router.replace("/(tabs)/sign-in");
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>Create your Cultural Beats account.</Text>

        <Formik<SignUpValues>
          initialValues={{
            name: "",
            email: "",
            username: "",
            password: "",
            confirm: "",
          }}
          validationSchema={signUpValidation}
          onSubmit={handleSignup}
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
              {/* Full Name */}
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="ex: Mark Zuckerberg"
                placeholderTextColor="#777c8c"
                value={values.name}
                onChangeText={handleChange("name")}
                onBlur={handleBlur("name")}
              />
              {touched.name && errors.name ? (
                <Text style={styles.errorText}>{errors.name}</Text>
              ) : (
                <Text style={styles.helperText}>
                  Your real full name for your profile.
                </Text>
              )}

              {/* Email */}
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="ex: markzuckerberg@domain.com"
                placeholderTextColor="#777c8c"
                value={values.email}
                onChangeText={handleChange("email")}
                onBlur={handleBlur("email")}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {touched.email && errors.email ? (
                <Text style={styles.errorText}>{errors.email}</Text>
              ) : (
                <Text style={styles.helperText}>
                  We’ll use this for login and account recovery.
                </Text>
              )}

              {/* Username */}
              <Text style={styles.label}>Username</Text>
              <TextInput
                style={styles.input}
                placeholder="ex: Mark2025"
                placeholderTextColor="#777c8c"
                value={values.username}
                onChangeText={handleChange("username")}
                onBlur={handleBlur("username")}
              />
              {touched.username && errors.username ? (
                <Text style={styles.errorText}>{errors.username}</Text>
              ) : (
                <Text style={styles.helperText}>
                  This is how others will see you in Cultural Beats.
                </Text>
              )}

              {/* Password */}
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="Create a password"
                placeholderTextColor="#777c8c"
                value={values.password}
                onChangeText={handleChange("password")}
                onBlur={handleBlur("password")}
              />
              {touched.password && errors.password ? (
                <Text style={styles.errorText}>{errors.password}</Text>
              ) : (
                <Text style={styles.helperText}>
                  At least 6 characters for better security.
                </Text>
              )}

              {/* Confirm Password */}
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="Re-enter your password"
                placeholderTextColor="#777c8c"
                value={values.confirm}
                onChangeText={handleChange("confirm")}
                onBlur={handleBlur("confirm")}
              />
              {touched.confirm && errors.confirm ? (
                <Text style={styles.errorText}>{errors.confirm}</Text>
              ) : (
                <Text style={styles.helperText}>
                  Make sure it matches the password above.
                </Text>
              )}

              {/* Firebase error */}
              {firebaseError && (
                <Text style={[styles.errorText, { textAlign: "center", marginTop: 8 }]}>
                  {firebaseError}
                </Text>
              )}

              {/* Primary Button */}
              <TouchableOpacity
                onPress={() => handleSubmit()}
                style={[
                  styles.primaryButton,
                  isLoading && { opacity: 0.7 },
                ]}
                activeOpacity={0.8}
                disabled={isLoading}
              >
                <Text style={styles.primaryButtonText}>
                  {isLoading ? "Creating Account..." : "Create Account"}
                </Text>
              </TouchableOpacity>

              {/* Success message */}
              {successMessage !== "" && (
                <Text style={styles.successText}>{successMessage}</Text>
              )}

              {/* Secondary Button */}
              <TouchableOpacity
                onPress={handleSignInPress}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>
                  Already have an account? Sign In
                </Text>
              </TouchableOpacity>
            </>
          )}
        </Formik>
      </ScrollView>
    </View>
  );
}

// ===================== STYLES ========================== //

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#050816",
    paddingHorizontal: 10,
    paddingTop: 30,
  },

  container: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: "#0c0f1c",
    borderRadius: 28,
    padding: 20,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.9,
    shadowRadius: 40,
    elevation: 20,
    paddingBottom: 40,
  },

  title: {
    textAlign: "center",
    fontSize: 28,
    color: "#fff",
    marginBottom: 10,
    letterSpacing: 0.5,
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
    color: "#00d8cc",
    fontSize: 13,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  input: {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderWidth: 1,
    borderColor: "#272e3f",
    color: "#fff",
    fontSize: 14,
  },

  helperText: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
  },

  errorText: {
    fontSize: 12,
    color: "#ff6b6b",
    marginTop: 4,
  },

  primaryButton: {
    backgroundColor: "#ff9f43",
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 18,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },

  primaryButtonText: {
    textAlign: "center",
    color: "#111827",
    fontWeight: "bold",
    fontSize: 15,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: "#4b5563",
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 20,
  },

  secondaryButtonText: {
    textAlign: "center",
    color: "#e5e7eb",
    fontWeight: "bold",
  },

  successText: {
    marginTop: 12,
    color: "#22c55e",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "600",
  },
});
