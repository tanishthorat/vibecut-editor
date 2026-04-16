import { Tour } from "nextstepjs";

export const steps: Tour[] = [
  {
    tour: "mainTour",
    steps: [
      {
        icon: "1",
        title: "Welcome to Ascension Studio! 🎬",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Ready to bring your stories to life? Let&apos;s take a quick tour
              to get you started on your creative journey with AI-powered
              Trailer Creation
            </p>
          </div>
        ),
        selector: "",
        side: "right",
        showSkip: true,
        nextRoute: "/dashboard",
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Create Your First Project",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click on this{" "}
              <span className="text-primary font-bold">New Project</span> card
              to start creating your first project. This will open up the
              project creation wizard.
            </p>
          </div>
        ),
        selector: "#step1",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
        viewportID: "scrollable-viewport-dashboard",
        blockKeyboardControl: true,
      },
      {
        icon: "3",
        title: "Name Your Project",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Give your project a memorable name. This will help you identify it
              later in your dashboard.
            </p>
          </div>
        ),
        selector: "#step2",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
        viewportID: "root-layout",
        blockKeyboardControl: true,
      },
      {
        icon: "4",
        title: "Create Your Project",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click{" "}
              <span className="text-primary font-bold">Create Project</span> to
              set up your new video project and start the creation process.
            </p>
          </div>
        ),
        selector: "#step3",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-prompt-tour",
    steps: [
      {
        icon: "1",
        title: "Describe Your Vision",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Enter a detailed prompt describing your video concept. Be specific
              about the genre, mood, characters, and story elements you want to
              include.
            </p>
          </div>
        ),
        selector: "#trailer-prompt-step-1",
        side: "top",
        showControls: true,
        showSkip: true,
        viewportID: "scrollable-viewport",
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Generate Your Script",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click the generate button to create a professional script based on
              your prompt. Our AI will craft scenes, dialogue, and visual
              descriptions.
            </p>
          </div>
        ),
        selector: "#trailer-prompt-step-2",
        side: "top",
        showControls: true,
        showSkip: true,
        viewportID: "scrollable-viewport",
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-script-tour",
    steps: [
      {
        icon: "1",
        title: "Navigate Scenes",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Use the scene list to navigate through the generated Scenes. Click
              on any scene to view its details and make edits.
            </p>
          </div>
        ),
        selector: "#trailer-script-step-1",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Overview and Edit Your Script",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              you can review the generated script. Click on any scene or
              dialogue to make edits and customize it to better fit your vision.
            </p>
          </div>
        ),
        selector: "#trailer-script-step-2",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        viewportID: "scrollable-viewport-script",
        blockKeyboardControl: true,
      },
      {
        icon: "3",
        title: "Continue to Next Step",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              You&apos;re ready for the next step. Click to begin designing your
              character.
            </p>
          </div>
        ),
        selector: "#trailer-script-step-3",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        nextRoute: "/character",
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-script-edit-tour",
    steps: [
      {
        icon: "1",
        title: "Please Enter Your Descriptions",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Customize your scene by entering descriptions for each scene.
              Click on any scene to edit its description.
            </p>
          </div>
        ),
        selector: "#trailer-script-edit-step-1",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        // viewportID: "scrollable-viewport-script",
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Save Your Script Changes",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Make sure to save changes by clicking{" "}
              <span className="text-primary-500 font-medium">Save Changes</span>{" "}
              before proceeding to the next step.
            </p>
          </div>
        ),
        selector: "#trailer-script-edit-step-2",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
      {
        icon: "3",
        title: "Continue to Next Step",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              You&apos;re ready for the next step. Click to begin designing your
              character.
            </p>
          </div>
        ),
        selector: "#trailer-script-step-3",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        nextRoute: "/character",
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-character-tour",
    steps: [
      {
        icon: "1",
        title: "Edit Character Descriptions",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Review and customize your character descriptions. Click on any
              character description to edit details like appearance,
              personality, or background to better match your vision.
            </p>
          </div>
        ),
        selector: "#trailer-character-step-1",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        viewportID: "scrollable-viewport-character",
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Generate Characters",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click the <span className="text-primary font-bold">Generate</span>{" "}
              button to create character profiles for characters in your script.
              Our AI will generate detailed visual references.
            </p>
          </div>
        ),
        selector: "#trailer-character-step-2",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
      {
        icon: "3",
        title: "Continue to Scene Generation",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Once you&apos;re satisfied with your characters, click{" "}
              <span className="text-primary font-bold">Continue</span> to move
              to the next step where you&apos;ll generate scenes for your video
              project.
            </p>
          </div>
        ),
        selector: "#trailer-character-step-3",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        nextRoute: "/scene",
      },
    ],
  },
  {
    tour: "trailer-character-edit-tour",
    steps: [
      {
        icon: "1",
        title: "Generate Character",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click the{" "}
              <span className="text-primary font-bold">
                Regenerate Character
              </span>{" "}
              button to reflect the updated character image.
            </p>
          </div>
        ),
        selector: "#trailer-character-edit-step-1",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Continue to Scene Generation",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Once you&apos;re satisfied with your characters, click{" "}
              <span className="text-primary font-bold">Continue</span> to move
              to the next step where you&apos;ll generate scenes for your video
              project.
            </p>
          </div>
        ),
        selector: "#trailer-character-step-3",
        side: "top",
        // showControls: true,
        showSkip: true,
        pointerPadding: 5,
        nextRoute: "/scene",
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-scene-tour",
    steps: [
      {
        icon: "1",
        title: "Generate All Scenes",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click the{" "}
              <span className="text-primary font-bold">Generate All Scene</span>{" "}
              button to create scene profiles for all the scenes in your script.
              Our AI will generate detailed descriptions and visual references.
            </p>
          </div>
        ),
        selector: "#trailer-scene-step-1",
        side: "right",
        showControls: false,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Continue to Audio generation",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click the{" "}
              <span className="text-primary font-bold">Continue to Audio</span>{" "}
              button to navigate to audio generation page.
            </p>
          </div>
        ),
        selector: "#trailer-scene-step-2",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        nextRoute: "/audio",
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-scene-stop-tour",
    steps: [
      {
        icon: "1",
        title: "Stop Scene Generation",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Click the <span className="text-primary font-bold">Stop</span>{" "}
              button to create scene profiles for all the scenes in your script.
              Our AI will generate detailed descriptions and visual references.
            </p>
          </div>
        ),
        selector: "#trailer-scene-step-1",
        side: "right",
        showControls: false,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
    ],
  },
  {
    tour: "trailer-audio-tour",
    steps: [
      {
        icon: "1",
        title: "Start Generating Audio",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Generate the audio for your scenes or you can proceed to next step
              and skip this step
            </p>
          </div>
        ),
        selector: "#trailer-audio-step-1",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
      {
        icon: "2",
        title: "Proceed to Editing Options",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              Generate the audio for your scenes or you can proceed to next step
              and skip this step
            </p>
          </div>
        ),
        selector: "#trailer-audio-step-2",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 5,
        blockKeyboardControl: true,
      },
      {
        icon: "3",
        title: "Choose Editing option",
        content: (
          <div className="text-center">
            <p className="neutral-300  ">
              How do you want to edit? Quick auto mode or detailed manual mode.
            </p>
          </div>
        ),
        selector: "#trailer-audio-step-3",
        side: "right",
        showControls: false,
        showSkip: true,
        blockKeyboardControl: true,
      },
    ],
  },
];
