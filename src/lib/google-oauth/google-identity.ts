type GoogleOAuth2 = typeof google.accounts.oauth2;
let gisPromise: Promise<GoogleOAuth2> | undefined;

export function loadGoogleIdentity(): Promise<GoogleOAuth2> {
  if (gisPromise) return gisPromise;

  if (typeof google !== "undefined" && google.accounts?.oauth2) {
    return Promise.resolve(google.accounts.oauth2);
  }

  gisPromise = new Promise<GoogleOAuth2>(
    (resolve, reject) => {
      const script = document.createElement("script");

      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;

      script.onload = () => {
        if (typeof google === "undefined" || !google.accounts?.oauth2) {
          script.remove();
          reject(new Error("GIS is unavailable"));
          return;
        }

        resolve(google.accounts.oauth2);
      };


      script.onerror = () => {
        script.remove();
        reject(new Error("Failed to load GIS"));
      };

      document.head.appendChild(script);
    },
  ).catch((error) => {
    gisPromise = undefined;
    throw error;
  });

  return gisPromise;
}
