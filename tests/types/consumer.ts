import {
    ConfirmationProvider,
    createConfirmation,
    promptConfirmation,
    type ConfirmationDialogProps,
    type ConfirmationProps,
    type ConfirmationProviderProps,
} from 'react-confirmation-box';

const options: ConfirmationProps = {title: 'Continue?'};
const decision: Promise<boolean> = promptConfirmation(options);
const scoped = createConfirmation(options);
const name: ConfirmationProviderProps['name'] = 'settings';
const text: ConfirmationDialogProps['confirmText'] = 'Continue';

// @ts-expect-error Unknown options must be rejected.
promptConfirmation({unknownOption: true});
// @ts-expect-error The provider must retain its React component type.
const invalidProvider: symbol = ConfirmationProvider;

void [decision, scoped, name, text, invalidProvider];
