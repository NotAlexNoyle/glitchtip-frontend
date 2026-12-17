# Setting up Error Tracking

Your web app can send any errors it encounters to GlitchTip, which will notify you and record the error as an issue so you can see the details.

## Configuring your app

Once you have created your GlitchTip project, the next step is to set up your web app so it can send error notifications to GlitchTip. If you previously selected a platform for your project and visit the Issues page, you will see detailed instructions for installing an SDK and configuring it to work with GlitchTip. If you did not select a platform, you can do that now on the project settings page, or you can read our [SDK documentation](/sdkdocs/). When you first visit the issues page you will also see the DSN for your project. If you need to view your DSN later, you will be able to find it on the project settings page. Follow the SDK instructions to get your app set up and give it your DSN.

<img src="/assets/documentation/start-project@1x.webp" srcset="/assets/documentation/start-project@2x.webp 2x"
     width="1000" height="820" loading="lazy"
     alt="The issues page of a new Django project, showing SDK setup instructions and the project's DSN." />

## Try it out

Next, add some code to your project that will generate an error, such as dividing by zero. Once the error has been generated, navigate back to the issues page and verify that GlitchTip is now keeping a watchful eye on your app. Make sure to remove your test error once you’ve confirmed everything is working.

<img src="/assets/documentation/one-issue@1x.webp" srcset="/assets/documentation/one-issue@2x.webp 2x"
     width="1000" height="420" loading="lazy"
     alt="The issues page showing a single ZeroDivisionError issue." />

Click the issue to see its stack trace, tags, breadcrumbs and every event that grouped into it.

<img src="/assets/documentation/issue-detail@1x.webp" srcset="/assets/documentation/issue-detail@2x.webp 2x"
     width="1000" height="1000" loading="lazy"
     alt="An IntegrityError issue with its tags, stack trace, event details and breadcrumbs." />

## Turn on alerts

Now that GlitchTip is receiving your project’s errors, you will probably want to activate project alerts. Open your project's settings from the organization's Projects page, choose the **Alerts** tab and click **New alert**.

<img src="/assets/documentation/new-project-alert@1x.webp" srcset="/assets/documentation/new-project-alert@2x.webp 2x"
     width="1000" height="1000" loading="lazy"
     alt="The New alert form for a project, set to email the storefront team when an issue gets 1 event in 1 minute." />

Here you can specify when you want to receive alerts based on the frequency of errors. By default, new project alerts email the project's team members. Click **Add recipient** to send them to a webhook or chat tool as well.

## Source Maps

For JavaScript projects, upload source maps to get readable stack traces. Use the [GlitchTip CLI (Beta)](/documentation/cli/) to inject debug IDs and upload source maps:

```bash
glitchtip-cli sourcemaps inject ./dist
glitchtip-cli sourcemaps upload ./dist --org my-org --project my-project
```

See the [SDK documentation](/sdkdocs/) for framework-specific setup instructions.
