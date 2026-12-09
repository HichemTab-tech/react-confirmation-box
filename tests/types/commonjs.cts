import confirmation = require('react-confirmation-box');
import {createElement} from 'react';

const options: confirmation.ConfirmationProps = {title: 'Continue?'};
const decision: Promise<boolean> = confirmation.promptConfirmation(options);
const provider = createElement(confirmation.ConfirmationProvider, {name: 'settings'});
const label: confirmation.ConfirmationDialogProps['confirmText'] = 'Continue';

// @ts-expect-error Unknown options must be rejected for CommonJS consumers too.
confirmation.promptConfirmation({unknownOption: true});

void [decision, provider, label];
