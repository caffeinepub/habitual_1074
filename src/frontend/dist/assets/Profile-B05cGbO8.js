import { k as useGetUserProfile, l as useSaveUserProfile, n as useInternetIdentity, r as reactExports, j as jsxRuntimeExports, m as motion, S as Skeleton, L as Label, I as Input, B as Button, o as LoaderCircle, U as User, p as ue } from "./index-CxlxaDJX.js";
function Profile() {
  const { data: profile, isLoading } = useGetUserProfile();
  const saveProfile = useSaveUserProfile();
  const { identity, clear } = useInternetIdentity();
  const [name, setName] = reactExports.useState("");
  reactExports.useEffect(() => {
    if (profile == null ? void 0 : profile.name) setName(profile.name);
  }, [profile]);
  async function handleSave(e) {
    e.preventDefault();
    try {
      await saveProfile.mutateAsync({ name });
      ue.success("Profile saved!");
    } catch {
      ue.error("Failed to save profile");
    }
  }
  const principal = (identity == null ? void 0 : identity.getPrincipal().toString()) ?? "";
  const initials = name ? name.split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2) : "U";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "max-w-2xl mx-auto px-4 md:px-6 py-8",
      "data-ocid": "profile.section",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold text-foreground mb-6", children: "Profile" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 12 },
            animate: { opacity: 1, y: 0 },
            className: "bg-card border border-border rounded-xl shadow-xs p-6",
            "data-ocid": "profile.card",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center mb-6", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold mb-3", children: initials }),
                principal && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground font-mono text-center max-w-full truncate px-4", children: [
                  principal.slice(0, 24),
                  "…"
                ] })
              ] }),
              isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", "data-ocid": "profile.loading_state", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-8 w-full" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-10 w-full" })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSave, className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "profile-name", className: "text-sm font-medium", children: "Display Name" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      id: "profile-name",
                      placeholder: "Your name",
                      value: name,
                      onChange: (e) => setName(e.target.value),
                      className: "mt-1",
                      "data-ocid": "profile.input"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Button,
                  {
                    type: "submit",
                    disabled: saveProfile.isPending,
                    className: "w-full",
                    "data-ocid": "profile.save_button",
                    children: saveProfile.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }),
                      "Saving..."
                    ] }) : "Save Profile"
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 12 },
            animate: { opacity: 1, y: 0 },
            transition: { delay: 0.15 },
            className: "bg-card border border-border rounded-xl shadow-xs p-6 mt-4",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-semibold text-sm text-foreground mb-3 flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(User, { className: "w-4 h-4" }),
                " Account"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  variant: "outline",
                  className: "w-full text-destructive hover:text-destructive hover:bg-destructive/5 border-destructive/30",
                  onClick: clear,
                  "data-ocid": "profile.delete_button",
                  children: "Sign out"
                }
              )
            ]
          }
        )
      ]
    }
  );
}
export {
  Profile
};
