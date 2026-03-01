"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Label } from "../../components/ui/FormBits";
import Button from "../../components/ui/Buttons";
import Toast from "../../components/Toast";

export default function VideoUpload() {
  const t = useTranslations("VideoUpload");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [toast, setToast] = useState({ message: "", type: "" });
  const [authStatus, setAuthStatus] = useState({
    authenticated: false,
    loading: true,
    error: null,
    authTriggered: false,
  });

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB in bytes

  const notify = (message, type = "info", autoCloseMs = 4000) => {
    console.log(`[Notify] Type: ${type}, Message: ${message}`);
    setToast({ message, type });
    if (autoCloseMs) {
      setTimeout(() => setToast({ message: "", type: "" }), autoCloseMs);
    }
  };

  // Check authentication status on component mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const authParam = urlParams.get("auth");

    // ✅ Prevent loop: if auth=success, don’t trigger OAuth again
    if (authParam === "success") {
      console.log("Auth success, skipping auto re-auth");
      return;
    }

    if (
      !authStatus.loading &&
      !authStatus.authenticated &&
      !authStatus.authTriggered
    ) {
      initAuth();
    }
  }, [authStatus.authenticated, authStatus.loading, authStatus.authTriggered]);

  const checkAuthStatus = async () => {
    try {
      setAuthStatus((prev) => ({ ...prev, loading: true }));
      const response = await fetch("/api/upload-to-drive?action=check-auth");
      const status = await response.json();
      setAuthStatus({
        authenticated: status.authenticated,
        loading: false,
        error: status.error,
        authTriggered: false,
      });
    } catch (error) {
      console.error("Error checking auth status:", error);
      setAuthStatus({
        authenticated: false,
        loading: false,
        error: "Failed to check authentication status",
        authTriggered: false,
      });
    }
  };

  const initAuth = async () => {
    try {
      setAuthStatus((prev) => ({ ...prev, authTriggered: true }));
      const response = await fetch("/api/upload-to-drive?action=init-auth");
      const data = await response.json();

      if (data.authUrl) {
        // Redirect to Google OAuth page
        window.location.href = data.authUrl;
      } else {
        notify(t("authInitFailed"), "error");
        setAuthStatus((prev) => ({ ...prev, authTriggered: false }));
      }
    } catch (error) {
      console.error("Error initializing auth:", error);
      notify(t("authInitFailed"), "error");
      setAuthStatus((prev) => ({ ...prev, authTriggered: false }));
    }
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    console.log(
      "[File Change] Selected file:",
      selectedFile?.name,
      "Size:",
      selectedFile?.size,
      "Type:",
      selectedFile?.type
    );
    if (selectedFile) {
      if (selectedFile.size > MAX_FILE_SIZE) {
        notify(t("fileTooLarge"), "error");
        setFile(null);
        return;
      }
      if (!selectedFile.type.startsWith("video/")) {
        notify(t("invalidFileType"), "error");
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log("[Submit] Starting upload process. File:", file?.name);
    if (!file) {
      notify(t("noFileSelected"), "error");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round(
            (event.loaded / event.total) * 100
          );
          console.log("[Upload Progress]", percentComplete + "%");
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          notify(t("uploadSuccess"), "success", 5000);
          setFile(null);
          if (document.getElementById("videoInput")) {
            document.getElementById("videoInput").value = "";
          }
          setUploadProgress(0);
        } else if (xhr.status === 401) {
          // Authentication required
          const response = JSON.parse(xhr.responseText);
          notify(response.error || t("authRequired"), "error");
          setAuthStatus({
            authenticated: false,
            loading: false,
            error: response.error,
            authTriggered: false,
          });
        } else {
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            notify(errorResponse.error || t("uploadFailed"), "error");
          } catch {
            notify(t("uploadFailed") + `: Status ${xhr.status}`, "error");
          }
        }
        setUploading(false);
      });

      xhr.addEventListener("error", () => {
        console.error("[Request Error] Network error occurred");
        notify(t("uploadFailed"), "error");
        setUploading(false);
      });

      xhr.addEventListener("abort", () => {
        console.log("[Request Aborted]");
        notify(t("uploadFailed"), "error");
        setUploading(false);
      });

      xhr.open("POST", "/api/upload-to-drive");
      xhr.send(formData);
    } catch (err) {
      console.error("[Submit Error]", err);
      notify(err.message || t("uploadFailed"), "error");
      setUploading(false);
    }
  };

  // Show loading state while checking auth or during auth flow
  if (authStatus.loading || authStatus.authTriggered) {
    return (
      <div className="min-h-screen bg-gray-50 py-2 flex flex-col items-center justify-center">
        <div className="text-lg">
          {authStatus.authTriggered
            ? "Redirecting to authentication..."
            : "Checking authentication status..."}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-2 flex flex-col items-center">
      <div className="mb-2">
        <Image
          src="/misc/logo.png"
          alt="Logo"
          width={300}
          height={80}
          className="object-cover"
        />
      </div>
      <div className="w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-md p-8 space-y-8">
          {toast.message && <Toast message={toast.message} type={toast.type} />}
          <h1 className="text-3xl font-bold text-black">{t("heading")}</h1>

          {!authStatus.authenticated ? (
            <div className="text-center space-y-4">
              <p className="text-red-600">
                {authStatus.error || t("authRequired")}
              </p>
              <Button onClick={initAuth}>Sign in with Google</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="videoInput">{t("uploadLabel")}</Label>
                <input
                  id="videoInput"
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-[#00ce85] file:text-white
                      hover:file:bg-green-600
                      transition-colors duration-200"
                  disabled={uploading}
                />
                <p className="mt-2 text-sm text-gray-500">
                  {t("fileSizeLimit")}
                </p>
              </div>
              {uploading && (
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-[#00ce85] h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                  <p className="text-sm text-gray-600 mt-2">
                    {t("uploadProgress")} {uploadProgress}%
                  </p>
                </div>
              )}
              <div className="flex justify-end">
                <Button type="submit" disabled={uploading || !file}>
                  {uploading ? t("uploading") : t("uploadButton")}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
