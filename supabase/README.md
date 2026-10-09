# Password recovery email setup

In Supabase Dashboard → Authentication → Email Templates → Reset Password,
replace the body with `templates/recovery.html` and save. Deploy the app changes
alongside this template change. This file is not automatically synced to Supabase.

The template deliberately includes `{{ .Token }}` and no verification link, so
email link scanners cannot consume the recovery token. The app requests the email
with `resetPasswordForEmail`, verifies the code with `verifyOtp` using
`type: 'recovery'`, then allows the authenticated user to set a new password.

Check the complete flow with an existing test account: request a code at
`/auth/forgot-password`, enter it on that page, set a new password, then sign out
and sign in with the new password. Also confirm an incorrect or reused code is
rejected. Request a new email after updating the template; old emails contain links.
