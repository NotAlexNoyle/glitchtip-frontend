# Getting Started

## Create an organization

After creating your account, the first step in getting GlitchTip up and running for your app is to create an organization. This may be your personal company or your customer’s company. Or it might be something you make up just to keep your projects organized. As you continue with GlitchTip, you will be able to make as many organizations as you need.

<img class="is-natural" src="/assets/documentation/new-org@1x.webp" srcset="/assets/documentation/new-org@2x.webp 2x"
     width="494" height="191" loading="lazy"
     alt="The Create a New Organization form, filled in with Fernhill Coffee." />

## Choose a subscription

If you are using our hosted service, after you create an organization you will be prompted to choose a subscription option for it. This will determine how many errors you can track each month for that organization. Subscription limits are based on events. An event is when your app sends data to GlitchTip. So any issue (a single type of error) happening repeatedly will generate multiple events. Paid plans also allow you to reach out to the GlitchTip team for more detailed support.

<img src="/assets/documentation/subscription@1x.webp" srcset="/assets/documentation/subscription@2x.webp 2x"
     width="1000" height="900" loading="lazy"
     alt="The subscription page showing the Free, Small, Medium and Large plans." />

## Make a project

The next step is to set up a project. A project corresponds to a single endpoint for receiving error messages and will help you to keep your issues organized. For purposes of illustration we will just make a single project. But in the future you might choose to set up separate projects for different parts of your app, for example, or to make separate projects for your staging and production instances. When setting up a project you can select the platform for that project. This will provide you with appropriate documentation for getting your app set up with error tracking, but it is optional.

<img src="/assets/documentation/new-project@1x.webp" srcset="/assets/documentation/new-project@2x.webp 2x"
     width="1000" height="790" loading="lazy"
     alt="The New project form with a name, the storefront team and the Django platform selected." />

## Create a team

Every project belongs to a team. If your organization has no teams yet, click **New team** next to the team picker on the New project form. Teams are for making sure the right people get notified when an error is reported. Any member of an organization can view and modify projects in that organization, but they can only receive notifications for a project if they are on the associated team.

<img src="/assets/documentation/new-team@1x.webp" srcset="/assets/documentation/new-team@2x.webp 2x"
     width="1000" height="640" loading="lazy"
     alt="The Create a New Team dialog, opened from the New project form." />

Once you have created your team and project, you can move on to setting up [error tracking](/documentation/error-tracking/) and [uptime monitoring](/documentation/uptime-monitoring/).
