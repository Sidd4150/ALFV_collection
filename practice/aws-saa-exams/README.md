# Private SAA-C03 practice exams

This is a local browser practice site made from the two question files you
provided and said you created:

- The PDF supplies question prompts and answer choices.
- The text file supplies answer keys and explanations.

The local question bank contains 471 questions with matching prompts, choices,
and answer notes. It includes single-answer and multi-answer items. Exams draw a
shuffled selection of 10, 20, 30, or 60 questions. After you submit each answer,
the site immediately shows the correct option and the explanation from your notes.

The question bank is git-ignored because you asked to keep this for private
practice. Do not force-add it or upload it to a public repository. Completed
exam scores and missed question details are saved in this browser's local
storage. Open `stats.html` or choose “View statistics” to see the score summary
and expandable exam history. The history stays on this device and is removed if
browser site data is cleared. Nothing is sent to a server. AWS service details can change, so compare any uncertain explanation
with the [official AWS SAA-C03 exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03.html).
This practice site is independent and is not affiliated with AWS.

## Open the site

From the repository root, run:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory practice/aws-saa-exams
```

Open <http://localhost:8080> in your browser. Stop the local server with Ctrl+C.
No AWS credentials, cloud resources, framework installation, or internet access
are required for the site itself. The official guide link needs internet access.

The app uses the local `questions.js` bank. The questions are deliberately kept
out of Git by the repository's root `.gitignore` rule.
