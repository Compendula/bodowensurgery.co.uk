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
                   Leave as "" and the service shows "Not yet available to pay online".

   To add a service, copy one block { ... }, paste it below, and change it.
   To remove a service, delete its block.
   The example prices below are placeholders: replace them with the
   practice's own fees before publishing.
   ===================================================================== */
window.BODOWEN_SERVICES = [
	{
		name: "\"To whom it may concern\" letter",
		description: "A short letter from your doctor confirming a medical fact.",
		price: 30,
		link: "https://buy.stripe.com/test_fZuaEY9RhcAtdrf7Km5sA00"
	},
	{
		name: "Insurance claim form",
		description: "Completion of a private insurance or income protection claim form.",
		price: 40,
		link: ""
	},
	{
		name: "Holiday cancellation form",
		description: "Completion of a travel insurance cancellation claim form.",
		price: 40,
		link: ""
	},
	
	
	{
		name: "Firearms licence medical report",
		description: "Medical report for a firearms or shotgun certificate application.",
		price: 110,
		link: ""
	},
	{
		name: "Driving medical (HGV, PSV or taxi)",
		description: "Medical examination and completion of the D4 or taxi licence form.",
		price: 120,
		link: ""
	}
];
