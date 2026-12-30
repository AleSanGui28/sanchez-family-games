import "./dialogs.css";

// Shared by React screens and the legacy setup, which have separate roots.
function showDialog(
  title: string,
  message: string,
  action?: string,
  destructive = false,
) {
  if (document.querySelector(".app-dialog")) return Promise.resolve(false);
  const dialog = document.createElement("dialog");
  dialog.className = "app-dialog";
  dialog.setAttribute("role", "alertdialog");
  dialog.setAttribute("aria-labelledby", "app-dialog-title");
  dialog.setAttribute("aria-describedby", "app-dialog-message");
  const heading = document.createElement("h2");
  heading.id = "app-dialog-title";
  heading.textContent = title;
  const description = document.createElement("p");
  description.id = "app-dialog-message";
  description.textContent = message;
  const buttons = document.createElement("div");
  dialog.append(heading, description, buttons);

  return new Promise<boolean>((resolve) => {
    function finish(accepted: boolean) {
      window.removeEventListener("hashchange", cancel);
      window.removeEventListener("popstate", cancel);
      dialog.close();
      dialog.remove();
      resolve(accepted);
    }
    function cancel() {
      finish(false);
    }
    function button(label: string, accept: boolean) {
      const element = document.createElement("button");
      element.type = "button";
      element.textContent = label;
      element.autofocus = !buttons.childElementCount;
      element.className = accept
        ? destructive
          ? "danger"
          : "accept"
        : "cancel";
      element.onclick = () => finish(accept);
      buttons.append(element);
    }
    if (action) button("Cancelar", false);
    button(action ?? "Entendido", true);
    dialog.oncancel = (event) => {
      event.preventDefault();
      cancel();
    };
    dialog.onkeydown = (event) => event.stopPropagation();
    window.addEventListener("hashchange", cancel);
    window.addEventListener("popstate", cancel);
    document.body.append(dialog);
    dialog.showModal();
  });
}

export function confirmAction(
  title: string,
  message: string,
  action: string,
  destructive = false,
) {
  return showDialog(title, message, action, destructive);
}

export async function showNotice(title: string, message: string) {
  await showDialog(title, message);
}

export async function showValidationNotice(event: Event) {
  const field = event.target;
  if (!(field instanceof HTMLInputElement)) return;
  event.preventDefault();
  // One submission can fire an invalid event for every incomplete field.
  if (document.querySelector(".app-dialog")) return;
  const label =
    field.getAttribute("aria-label") || field.labels?.[0]?.textContent?.trim();
  const validity = field.validity;
  let message = "Completa este campo para continuar.";
  if (validity.typeMismatch && field.type === "email")
    message = "Escribe una dirección de correo válida.";
  else if (validity.tooShort)
    message = `Usa al menos ${field.minLength} caracteres.`;
  else if (field.type === "number" && field.min && field.max)
    message = `Escribe un número entero entre ${field.min} y ${field.max}.`;
  else if (!validity.valueMissing) message = field.validationMessage;
  await showNotice(label || "Revisa el campo", message);
  if (field.isConnected) field.focus();
}
