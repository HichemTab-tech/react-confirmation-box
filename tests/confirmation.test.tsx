import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, act, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { ConfirmationProvider, promptConfirmation, type ConfirmationDialogProps, createConfirmation } from '../src';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../src/components/ui/alert-dialog';

const TestComponent = ({ title, description, onConfirm, onCancel, open, onOpenChange }: ConfirmationDialogProps) => (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{title}</AlertDialogTitle>
                <AlertDialogDescription>{description}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onConfirm}>Continue</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
);

afterEach(async () => {
    cleanup();
    // because of removing the item after timeout.
    await new Promise(resolve => setTimeout(resolve, 1000));
});

describe('ConfirmationProvider and promptConfirmation', () => {

    it('should show confirmation dialog and resolve with true when confirmed', async () => {
        render(<ConfirmationProvider Component={TestComponent} />);

        const confirmationPromise = promptConfirmation();

        const continueButton = await screen.findByText('Continue');
        expect(screen.findByText('Continue')).not.toBeNull();

        act(() => {
            continueButton.click();
        });

        const result = await confirmationPromise;
        expect(result).toBe(true);
    });

    it('should show confirmation dialog and resolve with false when canceled', async () => {
        render(<ConfirmationProvider Component={TestComponent} />);

        const confirmationPromise = promptConfirmation();

        const cancelButton = await screen.findByText('Cancel');
        expect(cancelButton).not.toBeNull();

        act(() => {
            cancelButton.click();
        });

        const result = await confirmationPromise;
        expect(result).toBe(false);
    });

    it('should resolve with false and call onCancel once when dismissed with Escape', async () => {
        render(<ConfirmationProvider />);
        const onCancel = vi.fn();
        const onResult = vi.fn();
        void promptConfirmation({onCancel}).then(onResult);

        const dialog = await screen.findByRole('alertdialog');
        fireEvent.keyDown(dialog, {key: 'Escape'});

        await waitFor(() => expect(onResult).toHaveBeenCalledExactlyOnceWith(false));
        expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('should honor confirmation when a custom dialog closes before confirming in the same click', async () => {
        function CloseFirstDialog({open, onOpenChange, onConfirm}: ConfirmationDialogProps) {
            return open ? (
                <button onClick={() => {
                    onOpenChange(false);
                    onConfirm();
                }}>Confirm and close</button>
            ) : null;
        }

        render(<ConfirmationProvider Component={CloseFirstDialog} />);
        const onCancel = vi.fn();
        const confirmationPromise = promptConfirmation({onCancel});

        fireEvent.click(await screen.findByRole('button', {name: 'Confirm and close'}));

        await expect(confirmationPromise).resolves.toBe(true);
        expect(onCancel).not.toHaveBeenCalled();
    });

    it('should open a custom dialog that reports its initial closed state', async () => {
        function ReportingDialog({open, onOpenChange, onConfirm}: ConfirmationDialogProps) {
            useEffect(() => {
                if (!open) {
                    onOpenChange(false);
                }
            }, [open, onOpenChange]);
            return open ? <button onClick={onConfirm}>Confirm</button> : null;
        }

        render(<ConfirmationProvider Component={ReportingDialog} />);
        const confirmationPromise = promptConfirmation();

        fireEvent.click(await screen.findByRole('button', {name: 'Confirm'}));

        await expect(confirmationPromise).resolves.toBe(true);
    });

    it('should render the dialog with custom props', async () => {
        render(<ConfirmationProvider Component={TestComponent} />);

        void promptConfirmation({
            title: 'Custom Title',
            description: 'Custom Description',
        });

        expect(await screen.findByText('Custom Title')).not.toBeNull();
        expect(await screen.findByText('Custom Description')).not.toBeNull();
    });

    it('should resolve confirmations scoped to a named provider', async () => {
        render(<ConfirmationProvider Component={TestComponent} name="secondary" />);

        const confirmationPromise = promptConfirmation({ title: 'Secondary flow' }, 'secondary');

        expect(await screen.findByText('Secondary flow')).not.toBeNull();
        const continueButton = await screen.findByText('Continue');

        act(() => {
            continueButton.click();
        });

        const result = await confirmationPromise;
        expect(result).toBe(true);
    });

    it('should allow createConfirmation to produce scoped helpers', async () => {
        const {
            ConfirmationProvider: ScopedProvider,
            promptConfirmation: scopedPrompt,
        } = createConfirmation(undefined, TestComponent);

        render(<ScopedProvider />);

        const confirmationPromise = scopedPrompt({ title: 'Scoped helper' });

        expect(await screen.findByText('Scoped helper')).not.toBeNull();
        const continueButton = await screen.findByText('Continue');

        act(() => {
            continueButton.click();
        });

        const result = await confirmationPromise;
        expect(result).toBe(true);
    });
});
