import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ApiError } from "@/api/client";
import { I18nProvider } from "@/i18n/I18nProvider";

import { ActionDialog } from "./ActionDialog";

// jsdom has no <dialog> methods.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  });
});

function setup(onConfirm: (reason: string) => Promise<unknown>) {
  const onClose = vi.fn();
  render(
    <I18nProvider>
      <ActionDialog open onClose={onClose} title="Suspend account" confirmLabel="Suspend" onConfirm={onConfirm} />
    </I18nProvider>,
  );
  return { onClose };
}

describe("ActionDialog", () => {
  it("needs a reason before confirming, then sends it", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const { onClose } = setup(onConfirm);
    const confirm = screen.getByRole("button", { name: "Suspend" });
    expect(confirm).toBeDisabled();

    await userEvent.type(screen.getByLabelText("Reason"), "  Fake bookings  ");
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);

    expect(onConfirm).toHaveBeenCalledWith("Fake bookings");
    expect(onClose).toHaveBeenCalled();
  });

  it("keeps the dialog open and shows the error when the action fails", async () => {
    const onConfirm = vi.fn().mockRejectedValue(new ApiError(409, "already_suspended", "Already"));
    const { onClose } = setup(onConfirm);
    await userEvent.type(screen.getByLabelText("Reason"), "Spam");
    await userEvent.click(screen.getByRole("button", { name: "Suspend" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Already suspended.");
    expect(onClose).not.toHaveBeenCalled();
  });
});
