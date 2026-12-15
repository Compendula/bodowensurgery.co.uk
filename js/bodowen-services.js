/* =====================================================================
   Bodowen Surgery – Private (non-NHS) services and prices
   ---------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT to change the services, prices
   or Stripe payment links.

   For each service:
     name        – what patients see
     description – one short line
     price       – in pounds, e.g. 25 or 12.50 (for display only: Stripe
                   charges whatever price is set on the payment link)
     link        – the Stripe Payment Link for this service,
                   e.g. "https://buy.stripe.com/abc123..."
                   Leave as "" and the service shows "Pay at reception".

   To add a service, copy one block { ... }, paste it below, and change it.
   To remove a service, delete its block.
   The example prices below are placeholders: replace them with the
   practice's own fees before publishing.
   ===================================================================== */
window.BODOWEN_SERVICES = [
	{
		name: "Private sick note",
		description: "For absences of 7 days or less, where an employer asks for a doctor's note.",
		price: 20,
		link: ""
	},
	{
		name: "\"To whom it may concern\" letter",
		description: "A short letter from your doctor confirming a medical fact.",
		price: 30,
		link: ""
	},
	{
		name: "Insurance claim form",
		description: "Completion of a private insurance or income protection claim form.",
		price: 50,
		link: ""
	},
	{
		name: "Holiday cancellation form",
		description: "Completion of a travel insurance cancellation claim form.",
		price: 40,
		link: ""
	},
	{
		name: "Fitness to participate certificate",
		description: "Confirmation that you are fit to take part in a sport or activity.",
		price: 40,
		link: ""
	},
	{
		name: "Pre-employment medical questionnaire",
		description: "Completion of an employer's health questionnaire.",
		price: 50,
		link: ""
	},
	{
		name: "Firearms licence medical report",
		description: "Medical report for a firearms or shotgun certificate application.",
		price: 80,
		link: ""
	},
	{
		name: "Driving medical (HGV, PSV or taxi)",
		description: "Medical examination and completion of the D4 or taxi licence form.",
		price: 120,
		link: ""
	}
];
