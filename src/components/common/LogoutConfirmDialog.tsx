"use client";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";

interface LogoutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
  userName?: string;
}

/**
 * Confirmation dialog shown before logout. Built on the shadcn Dialog
 * primitive. Used from the sidebar logout button AND from the settings
 * page logout button so the user always sees the same prompt.
 */
export function LogoutConfirmDialog({
  open, onOpenChange, onConfirm, isLoading, userName,
}: LogoutConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="logout-confirm-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LogOut className="h-5 w-5 text-destructive" />
            Sign out of your account?
          </DialogTitle>
          <DialogDescription>
            {userName ? (
              <>You're signed in as <span className="font-medium">{userName}</span>. You'll need to sign in again to access the dashboard.</>
            ) : (
              <>You'll need to sign in again to access the dashboard.</>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            data-testid="logout-confirm-cancel"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => onConfirm()}
            disabled={isLoading}
            data-testid="logout-confirm-submit"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <LogOut className="h-4 w-4 mr-2" />
            )}
            Sign out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
