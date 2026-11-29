/* ==========================================================================
   GymLog — Personal Fitness & Health Record
   Pure Vanilla JavaScript (Zero External Dependencies, Local-Only Storage)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'gymlog_data_v1';
  const THEME_KEY = 'gymlog_theme';
  const SCHEMA_VERSION = 1;
  const KG_TO_LB = 2.2046226218;
  const STORAGE_BUDGET_BYTES = 5 * 1024 * 1024; // Conservative 5 MB browser localStorage budget

  const WEEKDAYS = [
    { id: 1, name: 'Monday', short: 'Mon' },
    { id: 2, name: 'Tuesday', short: 'Tue' },
    { id: 3, name: 'Wednesday', short: 'Wed' },
    { id: 4, name: 'Thursday', short: 'Thu' },
    { id: 5, name: 'Friday', short: 'Fri' },
    { id: 6, name: 'Saturday', short: 'Sat' },
    { id: 0, name: 'Sunday', short: 'Sun' }
  ];


  const MUSCLE_GROUPS = ['Chest','Back','Shoulders','Biceps','Triceps','Forearms','Abs','Obliques','Quadriceps','Hamstrings','Glutes','Calves'];
  const EQUIPMENT_TYPES = ['Barbell','Dumbbell','Cable','Machine','Bodyweight','Resistance band','Kettlebell','Other'];
  const EXERCISE_CATALOGUE = [
    ['bench_press','Bench Press','Chest','Barbell'],['incline_bench_press','Incline Bench Press','Chest','Barbell'],['dumbbell_bench_press','Dumbbell Bench Press','Chest','Dumbbell'],['incline_dumbbell_press','Incline Dumbbell Press','Chest','Dumbbell'],['cable_fly','Cable Fly','Chest','Cable'],['pec_deck','Pec Deck Fly','Chest','Machine'],
    ['barbell_row','Barbell Row','Back','Barbell'],['pull_up','Pull-Up','Back','Bodyweight'],['lat_pulldown','Lat Pulldown','Back','Machine'],['seated_cable_row','Seated Cable Row','Back','Cable'],['one_arm_dumbbell_row','One-Arm Dumbbell Row','Back','Dumbbell'],['deadlift','Deadlift','Back','Barbell'],
    ['overhead_press','Overhead Press','Shoulders','Barbell'],['dumbbell_shoulder_press','Dumbbell Shoulder Press','Shoulders','Dumbbell'],['lateral_raise','Lateral Raise','Shoulders','Dumbbell'],['cable_lateral_raise','Cable Lateral Raise','Shoulders','Cable'],['reverse_pec_deck','Reverse Pec Deck','Shoulders','Machine'],
    ['barbell_curl','Barbell Curl','Biceps','Barbell'],['dumbbell_curl','Dumbbell Bicep Curl','Biceps','Dumbbell'],['hammer_curl','Hammer Curl','Biceps','Dumbbell'],['preacher_curl','Preacher Curl','Biceps','Machine'],
    ['triceps_pushdown','Triceps Pushdown','Triceps','Cable'],['overhead_triceps_extension','Overhead Triceps Extension','Triceps','Dumbbell'],['skull_crusher','Skull Crusher','Triceps','Barbell'],['bench_dip','Bench Dip','Triceps','Bodyweight'],
    ['wrist_curl','Wrist Curl','Forearms','Dumbbell'],['reverse_wrist_curl','Reverse Wrist Curl','Forearms','Barbell'],['farmer_carry','Farmer Carry','Forearms','Dumbbell'],
    ['plank','Plank','Abs','Bodyweight'],['crunch','Crunch','Abs','Bodyweight'],['hanging_leg_raise','Hanging Leg Raise','Abs','Bodyweight'],['cable_crunch','Cable Crunch','Abs','Cable'],
    ['russian_twist','Russian Twist','Obliques','Bodyweight'],['side_plank','Side Plank','Obliques','Bodyweight'],['woodchop','Cable Woodchop','Obliques','Cable'],
    ['back_squat','Back Squat','Quadriceps','Barbell'],['front_squat','Front Squat','Quadriceps','Barbell'],['leg_press','Leg Press','Quadriceps','Machine'],['leg_extension','Leg Extension','Quadriceps','Machine'],['goblet_squat','Goblet Squat','Quadriceps','Dumbbell'],
    ['romanian_deadlift','Romanian Deadlift','Hamstrings','Barbell'],['seated_leg_curl','Seated Leg Curl','Hamstrings','Machine'],['lying_leg_curl','Lying Leg Curl','Hamstrings','Machine'],['good_morning','Good Morning','Hamstrings','Barbell'],
    ['hip_thrust','Hip Thrust','Glutes','Barbell'],['glute_bridge','Glute Bridge','Glutes','Bodyweight'],['cable_kickback','Cable Glute Kickback','Glutes','Cable'],['bulgarian_split_squat','Bulgarian Split Squat','Glutes','Dumbbell'],
    ['standing_calf_raise','Standing Calf Raise','Calves','Machine'],['seated_calf_raise','Seated Calf Raise','Calves','Machine'],['dumbbell_calf_raise','Dumbbell Calf Raise','Calves','Dumbbell']
  ];
  const EXERCISE_GUIDANCE = {"bench_press":[["Set your eyes under the bar and grip just wider than shoulder width.","Keep shoulder blades retracted and feet planted before unracking.","Lower to the mid-to-lower chest with forearms close to vertical, then press up and slightly back."],["Bouncing the bar off the chest or flaring elbows aggressively.","Lifting hips or losing upper-back tension during the press."],["Use safety arms or a competent spotter; test their height before loading.","Do not force a painful shoulder or wrist range."]],"incline_bench_press":[["Set the bench to a modest incline, roughly 15–30 degrees.","Keep shoulder blades supported and lower the bar toward the upper chest.","Press without letting the shoulders roll forward at the top."],["Using a very steep incline that turns the movement into a shoulder press.","Lowering toward the neck instead of the upper chest."],["Set safeties or use a spotter before heavy sets.","Reduce the incline or range if the front of the shoulder hurts."]],"dumbbell_bench_press":[["Start with dumbbells over the mid-chest and wrists stacked over elbows.","Lower both dumbbells under control beside the chest.","Press upward while keeping the weights balanced rather than clashing them together."],["Allowing wrists to bend backward or dumbbells to drift unevenly.","Dropping into an excessively deep shoulder stretch."],["Use a safe method to get heavy dumbbells into and out of position.","Keep the range pain-free and avoid dropping weights near others."]],"incline_dumbbell_press":[["Set a low-to-moderate incline and begin with dumbbells above the upper chest.","Lower with elbows slightly tucked until a comfortable stretch is reached.","Press up while keeping each wrist stacked above its elbow."],["Setting the bench too steep or arching excessively.","Letting elbows flare and shoulders roll forward at the bottom."],["Choose a load you can safely bring into position.","Stop short of any painful shoulder depth."]],"cable_fly":[["Set pulleys around chest height and take a stable staggered stance.","Keep a soft bend in the elbows and bring hands together in a wide arc.","Return until the chest is stretched without letting shoulders roll forward."],["Turning the fly into a press by bending and straightening elbows.","Allowing the cables to pull the arms too far behind the torso."],["Check cable clips and pulley settings before starting.","Use light resistance; avoid an aggressive shoulder stretch."]],"pec_deck":[["Adjust the seat so handles or pads align around mid-chest.","Keep a soft elbow bend and bring the arms together smoothly.","Open until the chest stretches comfortably, keeping the shoulders down."],["Setting the seat too low or too high for shoulder alignment.","Letting the weight stack slam or forcing the arms far behind the body."],["Check the machine adjustment and pin before loading.","Use a comfortable range if the shoulder joint feels strained."]],"barbell_row":[["Hinge at the hips and brace so the torso angle stays steady.","Pull the bar toward the lower ribs or upper abdomen.","Lower until the arms extend while maintaining the same torso position."],["Jerking the torso upright to move the bar.","Rounding the lower back or pulling the bar toward the neck."],["Brace before each set and keep the bar path clear of knees.","Use a lighter load if spinal position cannot be maintained."]],"pull_up":[["Begin from a controlled hang with shoulders engaged rather than shrugged.","Pull elbows down until the chin clears the bar without craning the neck.","Lower under control to a comfortable full hang."],["Kipping or swinging when strict reps are intended.","Reaching the chin forward instead of lifting the chest."],["Check that the bar is secure and grip is reliable.","Use assistance if you cannot control the lowering phase."]],"lat_pulldown":[["Set thigh pads snugly and grip just outside shoulder width.","Lean back only slightly and pull the bar toward the upper chest.","Let the arms rise under control without losing trunk position."],["Pulling the bar behind the neck.","Rocking the torso or using momentum to move the stack."],["Check the thigh pad and cable attachment before use.","Avoid pulling through painful shoulder positions."]],"seated_cable_row":[["Sit tall with knees softly bent and torso braced.","Pull the handle toward the lower ribs while drawing elbows back.","Reach forward under control without rounding the lower back."],["Leaning far backward to finish each repetition.","Shrugging shoulders or rounding the spine at the reach."],["Check the footplate and attachment are secure.","Keep the load light enough to avoid sudden trunk movement."]],"one_arm_dumbbell_row":[["Support one hand and knee on a stable bench or brace in a split stance.","Pull the dumbbell toward the hip while keeping the torso square.","Lower until the shoulder blade reaches forward without twisting the trunk."],["Rotating the torso to swing the dumbbell upward.","Shrugging toward the ear instead of driving the elbow back."],["Use a stable support and keep the free hand clear of the dumbbell path.","Avoid twisting under heavy load; reduce weight if balance shifts."]],"deadlift":[["Stand with the bar over mid-foot and hinge to grip it just outside the legs.","Brace, bring the shins to the bar, and push the floor away.","Stand tall with hips and shoulders rising together; lower by hinging first."],["Letting the bar drift away from the legs or starting with a rounded back.","Hyperextending the lower back at lockout or jerking from the floor."],["Clear the floor and use collars; build load gradually with sound technique.","Stop if sharp back pain, numbness, or unusual symptoms occur."]],"overhead_press":[["Set the bar at upper-chest height with wrists stacked over forearms.","Brace glutes and abdomen, then press the bar close past the face.","Finish with the bar over mid-foot and lower under control."],["Excessive lower-back arch or ribs flaring to clear the head.","Pressing the bar far forward instead of moving the head around it."],["Use a rack with safeties and a clear overhead path.","Do not force overhead range if shoulder mobility is painful."]],"dumbbell_shoulder_press":[["Sit or stand with dumbbells near shoulder height and forearms vertical.","Press upward in a comfortable arc without shrugging excessively.","Lower slowly until elbows are just below or level with shoulders as tolerated."],["Overarching the back or letting wrists collapse.","Lowering too deeply when shoulder mobility is limited."],["Use a load you can safely bring to shoulder level.","Keep the range pain-free and avoid locking out aggressively."]],"lateral_raise":[["Stand tall with dumbbells beside the thighs and elbows softly bent.","Raise arms out to the sides to around shoulder height.","Lower slowly while keeping shoulders away from ears."],["Swinging the torso or shrugging to lift heavier weights.","Rotating thumbs sharply downward or raising far above shoulder height."],["Start light; this movement usually needs less load than pressing.","Stop or shorten range if shoulder pinching occurs."]],"cable_lateral_raise":[["Set the pulley low and stand side-on with the cable crossing in front or behind as comfortable.","Lead with the elbow and raise the arm out to the side.","Lower slowly while maintaining steady torso position."],["Leaning away and using body swing to start the repetition.","Shrugging or pulling the arm behind the body's comfortable plane."],["Check the handle and cable path before starting.","Use low resistance and avoid painful shoulder elevation."]],"reverse_pec_deck":[["Adjust the seat so handles align near shoulder height.","Keep elbows softly bent and sweep arms outward using the rear shoulders.","Return slowly without letting the stack pull the arms forward abruptly."],["Turning the movement into a row by bending elbows excessively.","Rounding the back or shrugging throughout the repetition."],["Set the machine range so shoulders are not forced forward.","Use a manageable load and avoid painful shoulder extension."]],"barbell_curl":[["Stand with elbows near the sides and wrists straight.","Curl the bar without moving the upper arms forward.","Lower until elbows are comfortably extended."],["Rocking the hips or leaning back to start the curl.","Bending wrists or letting elbows drift far forward."],["Keep the bar path clear and use collars if plates are loadable.","Reduce weight if the lower back or elbows take the strain."]],"dumbbell_curl":[["Hold dumbbells at the sides with palms facing forward or rotating naturally.","Curl while keeping elbows close to the torso.","Lower slowly without letting shoulders roll forward."],["Swinging the weights or moving elbows to finish reps.","Letting wrists fold backward under load."],["Use a load that allows a controlled lowering phase.","Stop if elbow or wrist pain develops."]],"hammer_curl":[["Hold dumbbells with palms facing each other and wrists neutral.","Curl without rotating the forearms or swinging the torso.","Lower under control to the starting position."],["Turning the wrists into a full supinated curl unintentionally.","Using momentum or allowing shoulders to take over."],["Keep wrists aligned and use a manageable grip load.","Avoid forcing the elbow into painful extension."]],"preacher_curl":[["Adjust the pad so the upper arms rest securely without the armpits being forced onto the edge.","Curl without lifting the upper arms from the pad.","Lower slowly and stop before the elbows are forced into a hard lockout."],["Dropping into the bottom position or bouncing off the pad.","Lifting shoulders or shifting elbows to move the load."],["Start lighter because the bottom position can load the elbow strongly.","Do not force full extension if it causes elbow discomfort."]],"triceps_pushdown":[["Set the cable around upper-chest height and keep elbows close to the sides.","Extend the elbows until the forearms are straight without snapping them.","Return until forearms rise while upper arms remain mostly still."],["Leaning bodyweight onto the handle or flaring elbows widely.","Moving the shoulders instead of isolating elbow extension."],["Check the attachment is clipped securely.","Avoid locking the elbows forcefully or using painful range."]],"overhead_triceps_extension":[["Hold one dumbbell overhead with elbows pointing mostly forward.","Bend elbows to lower the weight behind the head under control.","Extend elbows while keeping ribs down and upper arms steady."],["Flaring ribs and arching the lower back.","Allowing elbows to spread widely or forcing a deep stretch."],["Use a secure grip and a light starting load.","Avoid overhead range that irritates shoulders or elbows."]],"skull_crusher":[["Lie on a stable bench and hold the bar above the shoulders.","Bend elbows to lower the bar toward just behind the forehead.","Extend elbows to return while keeping upper arms relatively still."],["Lowering directly onto the face or moving the shoulders excessively.","Flaring elbows or snapping into lockout."],["Use a spotter or a safe grip with a load you can control.","Keep the bar path clear and stop if elbow pain occurs."]],"bench_dip":[["Place hands on a stable bench with fingers forward and shoulders supported.","Lower by bending elbows only as far as the shoulders tolerate.","Press through the hands to return without shrugging."],["Descending too deeply behind the torso.","Allowing shoulders to roll forward or elbows to flare."],["Use a stable bench that cannot slide; keep feet close to reduce load.","Skip this variation if it causes front-shoulder pain."]],"wrist_curl":[["Rest forearms on thighs or a bench with palms facing up and wrists just beyond the edge.","Lower the dumbbells by extending the wrists comfortably.","Curl the wrists upward without lifting the forearms."],["Moving the forearms instead of the wrists.","Using a heavy load and bouncing through the bottom."],["Use light weights and a controlled range.","Stop if wrist or tendon pain appears."]],"reverse_wrist_curl":[["Support forearms with palms facing down and wrists beyond the edge.","Raise the backs of the hands by extending the wrists.","Lower slowly without moving the elbows."],["Using momentum or lifting the forearms off the support.","Choosing too much load for the small wrist extensors."],["Begin with very light resistance.","Avoid painful end ranges and excessive volume."]],"farmer_carry":[["Pick up two weights with a neutral spine and shoulders level.","Walk with short controlled steps, braced trunk and steady breathing.","Set the weights down by hinging and bending knees under control."],["Leaning to one side or allowing shoulders to round forward.","Taking hurried steps or holding breath for the entire carry."],["Use a clear walking lane and secure handles.","Choose a load that allows upright posture and safe set-down."]],"plank":[["Place elbows under shoulders and extend legs with feet about hip-width apart.","Brace abdomen and glutes so head, ribs, hips and heels form one line.","Breathe steadily and stop the set when alignment cannot be maintained."],["Allowing hips to sag or rising into a pike.","Holding breath or looking forward and straining the neck."],["Use knees-down variation if full plank breaks form.","Stop if you feel back pain rather than abdominal effort."]],"crunch":[["Lie on your back with knees bent and feet grounded.","Exhale and curl shoulder blades slightly off the floor by tightening the abdomen.","Lower slowly without pulling the head or neck."],["Pulling the head with the hands or swinging for momentum.","Turning the crunch into a full sit-up."],["Keep hands lightly beside the head or across the chest.","Stop if the movement aggravates neck or back pain."]],"hanging_leg_raise":[["Hang from a secure bar with shoulders active and body still.","Tilt the pelvis and raise knees or straight legs without swinging.","Lower slowly until the body is controlled before the next rep."],["Swinging legs to generate momentum.","Arching the lower back and losing shoulder control."],["Verify the bar and grip are secure; use knee raises as a progression.","Use a spotter or captain's-chair version if grip is unreliable."]],"cable_crunch":[["Kneel facing the cable with rope beside the head and hips stacked over knees.","Curl ribs toward pelvis by flexing the trunk, not pulling with the arms.","Return slowly until the abdomen lengthens without sitting back."],["Pulling the rope with the arms or hinging mainly at the hips.","Using excessive load and jerking downward."],["Check the rope attachment and cable clip.","Use a pain-free spinal range and avoid forcing the neck."]],"russian_twist":[["Sit with knees bent, chest lifted and trunk braced; keep feet grounded initially.","Rotate the rib cage gently from side to side while hips stay steady.","Move slowly and keep the weight close to the torso."],["Swinging the arms while the torso barely rotates.","Leaning far back or using a heavy load that pulls the spine."],["Start unweighted and keep the range modest.","Avoid loaded twisting if you have back pain or spinal restrictions."]],"side_plank":[["Stack elbow under shoulder and align hips and legs.","Lift hips so head, torso and legs form a straight line.","Breathe steadily; regress by bending knees if alignment fails."],["Letting hips sag or rotating chest toward the floor.","Placing the elbow far away from the shoulder."],["Use a padded surface and a knees-bent version as needed.","Stop if shoulder or back pain occurs."]],"woodchop":[["Set the cable high or low and stand side-on with feet stable.","Rotate through the upper trunk and hips together while keeping arms relatively long.","Return slowly against the cable without letting it pull the body."],["Twisting only through the lower back or yanking with the arms.","Using momentum or allowing knees and feet to collapse inward."],["Start with light resistance and a stable stance.","Avoid fast loaded rotation if you have back symptoms."]],"back_squat":[["Set the bar across the upper back and brace before unracking.","Sit between the hips while knees track in line with toes.","Drive through the whole foot and stand without hips shooting up first."],["Allowing knees to collapse inward or heels to lift.","Losing trunk brace or descending beyond controllable depth."],["Use rack safeties set just below the lowest position.","Progress load only while depth and spinal position remain controlled."]],"front_squat":[["Rest the bar on the front shoulders with elbows lifted and upper arms near horizontal.","Brace and descend while keeping torso tall and knees tracking over toes.","Drive up while keeping elbows high and the bar supported on the shoulders."],["Letting elbows drop so the bar rolls into the hands.","Folding the torso forward or allowing heels to rise."],["Set rack safeties and practice the front rack with a light load.","Use straps or crossed-arm grip only if comfortable and secure."]],"leg_press":[["Set seat depth so hips stay supported and knees can bend comfortably.","Lower the platform under control with knees tracking over toes.","Press through the feet without snapping knees into lockout."],["Allowing lower back or pelvis to curl off the pad.","Lowering so deeply that hips tuck or knees collapse inward."],["Check the safety stops before loading.","Do not lock knees or use a depth that lifts the pelvis."]],"leg_extension":[["Align the machine pivot with the knee joint and pad just above the ankles.","Extend knees smoothly without kicking the weight.","Lower slowly to the start position."],["Using momentum or slamming into full extension.","Setting the pad too high or too low relative to the ankle."],["Adjust machine fit before adding weight.","Use a pain-free range, especially if knees are sensitive."]],"goblet_squat":[["Hold one dumbbell close to the chest with elbows pointing down.","Squat between the hips while keeping the whole foot grounded.","Stand by pushing the floor away and keeping the chest controlled."],["Letting the dumbbell drift away from the body.","Allowing knees to collapse inward or heels to lift."],["Start with a load that does not pull the torso forward.","Use a comfortable depth and stable footwear."]],"romanian_deadlift":[["Hold the bar close to thighs with knees softly bent.","Push hips back while the bar slides close down the legs.","Stop when hamstrings are stretched and spine remains neutral, then drive hips forward."],["Turning it into a squat by bending knees too much.","Rounding the back or lowering the bar far beyond hamstring range."],["Keep the bar close and start with light load to learn the hinge.","Do not chase floor depth if spinal position changes."]],"seated_leg_curl":[["Align the machine pivot with the knee and secure the thigh pad.","Curl heels down and back smoothly without lifting hips.","Return slowly until knees are comfortably extended."],["Using momentum or lifting the hips from the seat.","Setting the ankle pad too high or too low."],["Adjust thigh and ankle pads before the set.","Stop if the machine causes sharp knee or hamstring pain."]],"lying_leg_curl":[["Lie with knees aligned to the machine pivot and pad just above the heels.","Curl the pad toward the glutes while keeping hips against the bench.","Lower slowly without letting the weight stack slam."],["Arching the lower back or lifting hips to finish reps.","Using a short, jerky range."],["Check machine alignment and pad position.","Use a manageable load if hamstring cramping occurs."]],"good_morning":[["Place a light bar securely across the upper back and soften the knees.","Hinge hips backward while keeping ribs braced and spine neutral.","Stop when hamstrings limit the hinge, then return by extending hips."],["Rounding the back or turning the movement into a squat.","Using heavy weight before mastering the hip hinge."],["Begin with a dowel or very light bar and controlled range.","Avoid this movement if it triggers back pain; seek coaching for technique."]],"hip_thrust":[["Position upper back against a stable bench with bar padded across the hip crease.","Drive through the feet and extend hips until torso and thighs align.","Lower under control without losing foot position."],["Overarching the lower back at lockout.","Placing feet too far away or pushing through the toes only."],["Secure the bench and use a bar pad; check bar stability.","Finish with ribs down rather than forcing extra lumbar extension."]],"glute_bridge":[["Lie on the floor with knees bent and feet hip-width apart.","Brace abdomen and lift hips by squeezing glutes.","Pause when hips align with torso, then lower slowly."],["Pushing into a large lower-back arch.","Letting knees fall inward or feet sit too far away."],["Start with bodyweight before adding load.","Use a pain-free range and avoid pushing through back pain."]],"cable_kickback":[["Attach an ankle cuff and hold the machine for balance.","Move the working leg backward from the hip with knee softly bent.","Return slowly without letting the cable pull the torso forward."],["Arching the lower back or rotating hips open.","Swinging the leg high to move more weight."],["Check cuff and cable clip before starting.","Use light resistance and keep pelvis level."]],"bulgarian_split_squat":[["Place rear foot on a stable bench and set front foot far enough forward for balance.","Lower the rear knee toward the floor while front knee tracks over toes.","Drive through the front foot to stand without pushing off the rear leg."],["Setting the front foot too close and forcing the knee forward.","Losing balance or allowing the front knee to collapse inward."],["Use bodyweight or hold a support while learning balance.","Ensure the rear support cannot move and use a pain-free depth."]],"standing_calf_raise":[["Set shoulders under pads and place balls of feet on the platform.","Lower heels until calves stretch comfortably, keeping ankles aligned.","Rise through the big-toe side of the foot and pause at the top."],["Bouncing at the bottom or using knee bend to create momentum.","Rolling ankles outward or inward."],["Check shoulder pads and foot platform are secure.","Avoid dropping into a forced stretch or bouncing under load."]],"seated_calf_raise":[["Position knees under the pad with balls of feet on the platform.","Lower heels slowly to a comfortable stretch.","Raise heels as high as possible without rolling ankles."],["Using a short, bouncing range.","Allowing knees to shift or ankles to roll."],["Adjust pad pressure so it rests securely on the thighs.","Use controlled range and stop if Achilles or ankle pain occurs."]],"dumbbell_calf_raise":[["Hold dumbbells at sides and stand with forefeet on a stable raised surface if used.","Lower heels under control, then rise through the balls of the feet.","Pause briefly at the top and keep knees in the intended position."],["Bouncing or using the dumbbells to swing the body.","Rolling ankles or letting one side do most of the work."],["Use a stable surface and keep a hand near support for balance.","Start with light dumbbells and avoid an aggressive heel drop."]]};

  const EXERCISE_DEMO_PHOTOS = {
    bench_press: 'assets/exercises/bench_press.svg',
    incline_bench_press: 'assets/exercises/incline_bench_press.svg',
    dumbbell_bench_press: 'assets/exercises/dumbbell_bench_press.svg',
    incline_dumbbell_press: 'assets/exercises/incline_dumbbell_press.svg',
    cable_fly: 'assets/exercises/cable_fly.svg',
    pec_deck: 'assets/exercises/pec_deck.svg',
    barbell_row: 'assets/exercises/barbell_row.svg',
    pull_up: 'assets/exercises/pull_up.svg',
    lat_pulldown: 'assets/exercises/lat_pulldown.svg',
    seated_cable_row: 'assets/exercises/seated_cable_row.svg',
    one_arm_dumbbell_row: 'assets/exercises/one_arm_dumbbell_row.svg',
    deadlift: 'assets/exercises/deadlift.svg',
    overhead_press: 'assets/exercises/overhead_press.svg',
    dumbbell_shoulder_press: 'assets/exercises/dumbbell_shoulder_press.svg',
    lateral_raise: 'assets/exercises/lateral_raise.svg',
    cable_lateral_raise: 'assets/exercises/cable_lateral_raise.svg',
    reverse_pec_deck: 'assets/exercises/reverse_pec_deck.svg',
    barbell_curl: 'assets/exercises/barbell_curl.svg',
    dumbbell_curl: 'assets/exercises/dumbbell_curl.svg',
    hammer_curl: 'assets/exercises/hammer_curl.svg',
    preacher_curl: 'assets/exercises/preacher_curl.svg',
    triceps_pushdown: 'assets/exercises/triceps_pushdown.svg',
    overhead_triceps_extension: 'assets/exercises/overhead_triceps_extension.svg',
    skull_crusher: 'assets/exercises/skull_crusher.svg',
    bench_dip: 'assets/exercises/bench_dip.svg'
  };

  function makeBuiltinExercise([id,name,muscleGroup,equipment]) {
    const guidance = EXERCISE_GUIDANCE[id];
    return {
      id:'ex_'+id,name,muscleGroup,equipment,custom:false,favorite:false,
      demoPhoto: EXERCISE_DEMO_PHOTOS[id] || '',
      instructions:guidance ? guidance[0] : ['Use a controlled range of motion.','Keep the target muscles engaged and maintain stable joints.','Return to the start position slowly.'],
      commonMistakes:guidance ? guidance[1] : ['Using momentum instead of controlled movement','Choosing a load that compromises technique'],
      safetyTips:guidance ? guidance[2] : ['Start with a manageable load and build gradually','Stop if you feel sharp pain or unusual symptoms']
    };
  }

  const BUILTIN_EXERCISES = EXERCISE_CATALOGUE.map(makeBuiltinExercise);

  // -------------------- Date & Math Helpers --------------------

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseISODate(iso) {
    if (!iso || typeof iso !== 'string') return null;
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function shiftISODate(iso, deltaDays) {
    const dt = parseISODate(iso) || new Date();
    dt.setDate(dt.getDate() + deltaDays);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getWeekdayFromISO(iso) {
    const dt = parseISODate(iso);
    return dt ? dt.getDay() : new Date().getDay();
  }

  function getWeekdayName(dayIndex) {
    const found = WEEKDAYS.find((w) => w.id === Number(dayIndex));
    return found ? found.name : '';
  }

  function formatDisplayDate(iso) {
    const dt = parseISODate(iso);
    if (!iso || !dt) return iso || '—';
    const today = getTodayISO();
    const weekday = dt.toLocaleDateString(undefined, { weekday: 'short' });
    const full = dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    return iso === today ? `Today · ${weekday}, ${full}` : `${weekday}, ${full}`;
  }

  function formatShortDate(iso) {
    const dt = parseISODate(iso);
    if (!dt) return iso || '';
    return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function toKg(weight, unit) {
    const n = Number(weight);
    if (!Number.isFinite(n)) return null;
    return unit === 'lb' ? n / KG_TO_LB : n;
  }

  function fromKg(weightKg, targetUnit) {
    const n = Number(weightKg);
    if (!Number.isFinite(n)) return null;
    return targetUnit === 'lb' ? n * KG_TO_LB : n;
  }

  function convertWeight(weight, fromUnit, toUnit) {
    if (weight === null || weight === undefined || weight === '') return null;
    const n = Number(weight);
    if (!Number.isFinite(n)) return null;
    if (fromUnit === toUnit) return n;
    return fromUnit === 'kg' ? n * KG_TO_LB : n / KG_TO_LB;
  }

  function roundNum(val, decimals = 1) {
    if (val === null || val === undefined || !Number.isFinite(Number(val))) return null;
    const factor = Math.pow(10, decimals);
    return Math.round(Number(val) * factor) / factor;
  }

  function calculateBMI(weightKg, heightCm) {
    const w = Number(weightKg);
    const h = Number(heightCm);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    const meters = h / 100;
    return roundNum(w / (meters * meters), 1);
  }

  function getIndianAdultBmiAssessment(bmi) {
    if (bmi < 18.5) return { category: 'Underweight', rating: 'Bad', tone: 'warning', explanation: 'Below the adult healthy range. Consider reviewing nutrition and discussing unexplained low weight with a healthcare professional.' };
    if (bmi < 23) return { category: 'Healthy range', rating: 'Good', tone: 'good', explanation: 'Within the commonly used Asian-Indian adult healthy range.' };
    if (bmi < 25) return { category: 'Overweight', rating: 'Average', tone: 'caution', explanation: 'Above the Asian-Indian healthy range; health risk can rise from this BMI level.' };
    return { category: 'Obesity range', rating: 'Bad', tone: 'warning', explanation: 'In the Asian-Indian adult screening range associated with higher health risk. BMI alone cannot diagnose health status.' };
  }

  function renderBmiCard() {
    const card = document.getElementById('health-bmi-card');
    const valueEl = document.getElementById('health-bmi-value');
    const categoryEl = document.getElementById('health-bmi-category');
    const ratingEl = document.getElementById('health-bmi-rating');
    const noteEl = document.getElementById('health-bmi-note');
    if (!card || !valueEl || !categoryEl || !ratingEl || !noteEl) return;
    const latest = getLatestWeightEntry();
    const heightCm = parseOptionalNumber(state.profile.heightCm) || (latest ? parseOptionalNumber(latest.heightCm) : null);
    if (!latest || !heightCm || heightCm < 50 || heightCm > 260) {
      valueEl.textContent = '—';
      categoryEl.textContent = 'BMI unavailable';
      ratingEl.textContent = 'Not rated';
      ratingEl.className = 'bmi-rating';
      noteEl.textContent = !latest ? 'Add a body-weight entry to calculate BMI.' : 'Add a valid height in Profile → Personal Information to calculate BMI.';
      return;
    }
    const weightKg = toKg(latest.weight, latest.unit);
    const rawBmi = weightKg / Math.pow(heightCm / 100, 2);
    if (!Number.isFinite(rawBmi) || rawBmi <= 0) {
      valueEl.textContent = '—'; categoryEl.textContent = 'BMI unavailable'; ratingEl.textContent = 'Not rated';
      ratingEl.className = 'bmi-rating'; noteEl.textContent = 'Check the latest weight and height entries.'; return;
    }
    const bmi = roundNum(rawBmi, 1);
    const assessment = getIndianAdultBmiAssessment(rawBmi);
    valueEl.textContent = bmi.toFixed(1);
    categoryEl.textContent = assessment.category;
    ratingEl.textContent = assessment.rating;
    ratingEl.className = 'bmi-rating bmi-rating-' + assessment.tone;
    noteEl.textContent = assessment.explanation + ' Based on latest weight (' + formatDisplayDate(latest.date) + ') and height (' + heightCm + ' cm). BMI is a screening measure, not a diagnosis; muscle mass and waist size are not captured.';
  }


  function formatWater(ml, unit) {
    if (ml === null || ml === undefined) return '—';
    const n = Number(ml);
    if (!Number.isFinite(n)) return '—';
    if (unit === 'L') return `${roundNum(n / 1000, 2)} L`;
    return `${Math.round(n)} ml`;
  }

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseOptionalNumber(val) {
    if (val === '' || val === null || val === undefined) return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  // -------------------- Default State & Storage --------------------

  function createDefaultState() {
    const schedule = {};
    WEEKDAYS.forEach((w) => {
      schedule[String(w.id)] = { title: '', exercises: [] };
    });

    return {
      schemaVersion: SCHEMA_VERSION,
      profile: {
        name: '',
        heightCm: null,
        weightUnit: 'kg',
        waterUnit: 'ml',
        theme: 'light'
      },
      targets: {
        water: 2500,
        sleep: 7,
        steps: 7000,
      },
      exercises: BUILTIN_EXERCISES.map((e) => ({ ...e })),
      schedule,
      workouts: [],
      weights: [],       // [ { id, date, weight, unit, heightCm } ]
      healthLogs: {},    // { 'YYYY-MM-DD': { water: number|null, sleep: number|null, steps: number|null } }
      workoutChecklists: {}, // { 'YYYY-MM-DD': { completed: string[], touched: boolean, status?: 'completed'|'missed' } }
      workoutOverrides: {}, // { 'YYYY-MM-DD': { type: 'rest'|'custom', title: string, exercises: [] } }
      photos: []         // [ { id, date, note, dataUrl, sizeBytes } ]
    };
  }

  function createWorkoutPlanSnapshot(plan, source = 'captured') {
    const exercises = Array.isArray(plan && plan.exercises) ? plan.exercises : [];
    return {
      type: plan && plan.type === 'rest' || !exercises.length ? 'rest' : 'custom',
      title: String(plan && plan.title || ''),
      isOverride: Boolean(plan && plan.isOverride),
      source,
      exercises: exercises.map((exercise, index) => ({
        scheduleId: String(exercise.scheduleId || 'legacy_' + index),
        exerciseId: exercise.exerciseId || '',
        name: String(exercise.name || 'Exercise'),
        equipment: String(exercise.equipment || ''),
        defaultSets: Number(exercise.defaultSets) || 3,
        defaultReps: Number(exercise.defaultReps) || 10
      }))
    };
  }

  function captureWorkoutPlanSnapshot(dateISO, plan) {
    const current = state.workoutChecklists[dateISO] || { completed: [], touched: false };
    if (current.planSnapshot) return current.planSnapshot;
    const snapshot = createWorkoutPlanSnapshot(plan, 'captured');
    state.workoutChecklists[dateISO] = { ...current, planSnapshot: snapshot };
    return snapshot;
  }

  function migrateAndNormalizeData(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const merged = {
      schemaVersion: SCHEMA_VERSION,
      profile: {
        ...base.profile,
        ...(raw.profile && typeof raw.profile === 'object' ? raw.profile : {})
      },
      targets: {
        water: Number(raw.targets && raw.targets.water) > 0 ? Number(raw.targets.water) : base.targets.water,
        sleep: Number(raw.targets && raw.targets.sleep) > 0 ? Number(raw.targets.sleep) : base.targets.sleep,
        steps: Number(raw.targets && raw.targets.steps) > 0 ? Number(raw.targets.steps) : base.targets.steps
      },
      exercises: (() => {
        const saved = Array.isArray(raw.exercises) ? raw.exercises : [];
        const byId = new Map(saved.map((e) => [e.id, e]));
        const mergedExercises = base.exercises.map((e) => ({ ...e, ...(byId.get(e.id) || {}) }));
        saved.filter((e) => e && e.custom && !mergedExercises.some((x) => x.id === e.id)).forEach((e) => mergedExercises.push(e));
        return mergedExercises;
      })(),
      schedule: { ...base.schedule },
      workouts: Array.isArray(raw.workouts) ? raw.workouts : [],
      weights: Array.isArray(raw.weights) ? raw.weights : [],
      healthLogs: raw.healthLogs && typeof raw.healthLogs === 'object' && !Array.isArray(raw.healthLogs)
        ? raw.healthLogs
        : {},
      workoutChecklists: raw.workoutChecklists && typeof raw.workoutChecklists === 'object' && !Array.isArray(raw.workoutChecklists)
        ? raw.workoutChecklists
        : {},
      workoutOverrides: raw.workoutOverrides && typeof raw.workoutOverrides === 'object' && !Array.isArray(raw.workoutOverrides)
        ? raw.workoutOverrides
        : {},
      photos: Array.isArray(raw.photos) ? raw.photos : []
    };

    if (raw.schedule && typeof raw.schedule === 'object') {
      WEEKDAYS.forEach((w) => {
        const key = String(w.id);
        if (raw.schedule[key] && typeof raw.schedule[key] === 'object') {
          merged.schedule[key] = {
            title: String(raw.schedule[key].title || ''),
            exercises: Array.isArray(raw.schedule[key].exercises) ? raw.schedule[key].exercises : []
          };
        }
      });
    }

    // Assign stable IDs before snapshotting so old checklist IDs continue to match.
    Object.entries(merged.schedule).forEach(([weekday, plan]) => {
      if (!Array.isArray(plan.exercises)) plan.exercises = [];
      plan.exercises.forEach((exercise, index) => {
        if (!exercise.scheduleId) exercise.scheduleId = 'legacy_plan_' + weekday + '_' + index;
      });
    });
    Object.entries(merged.workoutOverrides).forEach(([date, plan]) => {
      if (!Array.isArray(plan.exercises)) plan.exercises = [];
      plan.exercises.forEach((exercise, index) => {
        if (!exercise.scheduleId) exercise.scheduleId = 'legacy_override_' + date + '_' + index;
      });
    });

    // Older records did not retain their planned workout. Freeze the plan as it
    // exists during migration; the original historical version cannot be recovered.
    Object.entries(merged.workoutChecklists).forEach(([date, daily]) => {
      if (!daily || typeof daily !== 'object') return;
      const recorded = daily.touched === true || ['missed', 'completed', 'in_progress'].includes(daily.status);
      if (!recorded || daily.planSnapshot) return;
      const override = merged.workoutOverrides[date];
      const weekday = String(getWeekdayFromISO(date));
      const weekly = merged.schedule[weekday] || { title: '', exercises: [] };
      const plan = override
        ? { ...override, isOverride: true }
        : { ...weekly, type: weekly.exercises && weekly.exercises.length ? 'custom' : 'rest', isOverride: false };
      merged.workoutChecklists[date] = {
        ...daily,
        planSnapshot: createWorkoutPlanSnapshot(plan, 'legacy-current-plan')
      };
    });

    // Every weight row needs its own stable identity for precise editing/deletion.
    merged.weights = merged.weights.map((entry, index) => ({
      ...entry,
      id: entry.id || ('legacy_weight_' + (entry.date || 'undated') + '_' + index)
    }));

    if (merged.profile.weightUnit !== 'kg' && merged.profile.weightUnit !== 'lb') {
      merged.profile.weightUnit = 'kg';
    }
    if (merged.profile.waterUnit !== 'ml' && merged.profile.waterUnit !== 'L') {
      merged.profile.waterUnit = 'ml';
    }
    if (merged.profile.theme !== 'light' && merged.profile.theme !== 'dark') {
      merged.profile.theme = 'light';
    }

    return merged;
  }

  let state = createDefaultState();
  let storageAvailable = true;

  const uiState = {
    activeSection: 'home',
    homeDate: getTodayISO(),
    workoutDate: getTodayISO(),
    calendarDate: getTodayISO(),
    calendarMonth: getTodayISO().slice(0, 7),
    homeMode: '',
    homeTrendDetailOpen: false,
    progressRange: '30',
    progressGranularity: 'daily',
    progressStartDate: shiftISODate(getTodayISO(), -29),
    progressEndDate: getTodayISO(),
    healthDetail: '',
    selectedStrengthExercise: '',
    compareWeekday: String(new Date().getDay()),
    compareCurrentId: '',
    compareBaselineId: '',
    libraryView: 'all',
    libraryMuscle: '',
    photoCompareA: '',
    photoCompareB: ''
  };

  function loadState() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = migrateAndNormalizeData(parsed);
      } else {
        state = createDefaultState();
        const savedTheme = window.localStorage.getItem(THEME_KEY);
        if (savedTheme === 'dark' || savedTheme === 'light') {
          state.profile.theme = savedTheme;
        }
      }
    } catch (err) {
      storageAvailable = false;
      state = createDefaultState();
    }
    applyTheme(state.profile.theme, false);
  }

  function saveState() {
    if (!storageAvailable) return { ok: true, inMemoryOnly: true };
    try {
      const serialized = JSON.stringify(state);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      window.localStorage.setItem(THEME_KEY, state.profile.theme);
      return { ok: true };
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        showToast('Browser storage limit reached. Export a backup or remove older photos.', true);
        return { ok: false, quotaExceeded: true };
      }
      showToast('Could not save data to local storage.', true);
      return { ok: false, error: err };
    }
  }

  function getStorageStats() {
    const fullStr = JSON.stringify(state);
    const totalBytes = new Blob([fullStr]).size;
    const photosStr = JSON.stringify(state.photos);
    const photoBytes = new Blob([photosStr]).size;
    const pct = Math.min(100, roundNum((totalBytes / STORAGE_BUDGET_BYTES) * 100, 1));
    return {
      totalBytes,
      photoBytes,
      totalKB: roundNum(totalBytes / 1024, 1),
      photoKB: roundNum(photoBytes / 1024, 1),
      budgetMB: roundNum(STORAGE_BUDGET_BYTES / (1024 * 1024), 1),
      pct
    };
  }

  // -------------------- UI Feedback (Toast & Modal) --------------------

  let modalDirty = false;

  function showToast(message, isError = false) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast${isError ? ' error' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function openModal({ title, bodyHtml, footerButtons = [], onOpen }) {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    footerEl.innerHTML = '';
    modalDirty = false;
    bodyEl.oninput = () => { modalDirty = true; };
    bodyEl.onchange = () => { modalDirty = true; };
    bodyEl.onclick = (event) => { if (event.target.closest('[data-modal-dirty]')) modalDirty = true; };

    footerButtons.forEach((btnCfg) => {
      const btn = document.createElement('button');
      btn.type = btnCfg.type || 'button';
      btn.className = `btn ${btnCfg.className || 'btn-secondary'}`;
      btn.textContent = btnCfg.label;
      if (btnCfg.id) btn.id = btnCfg.id;
      if (btnCfg.form) btn.setAttribute('form', btnCfg.form);
      btn.addEventListener('click', () => {
        if (btnCfg.onClick) btnCfg.onClick();
      });
      footerEl.appendChild(btn);
    });

    backdrop.classList.remove('hidden');
    if (onOpen) onOpen(bodyEl);
  }

  function closeModal(force = false) {
    if (!force && modalDirty && !window.confirm('You have unsaved changes. Discard them and close this dialog?')) return;
    modalDirty = false;
    const backdrop = document.getElementById('modal-backdrop');
    document.getElementById('modal-body').innerHTML = '';
    document.getElementById('modal-footer').innerHTML = '';
    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.textContent = '';
    backdrop.classList.add('hidden');
    modalDirty = false;
  }

  function confirmAction({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    openModal({
      title,
      bodyHtml: `<p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">${message}</p>`,
      footerButtons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
        {
          label: confirmLabel,
          className: danger ? 'btn-danger' : 'btn-primary',
          id: 'modal-confirm-btn',
          onClick: () => {
            closeModal(true);
            onConfirm();
          }
        }
      ]
    });
  }

  // -------------------- Theme & Navigation --------------------

  function applyTheme(theme, persist = true) {
    const valid = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    state.profile.theme = valid;

    const moon = document.getElementById('theme-icon-moon');
    const sun = document.getElementById('theme-icon-sun');
    if (moon && sun) {
      moon.classList.toggle('hidden', valid === 'dark');
      sun.classList.toggle('hidden', valid !== 'dark');
    }

    const profileThemeSelect = document.getElementById('profile-theme');
    if (profileThemeSelect) profileThemeSelect.value = valid;

    if (persist) {
      saveState();
      renderActiveSection();
    }
  }

  function navigateTo(sectionName, subtabId = null) {
    uiState.activeSection = sectionName;
    if (sectionName === 'progress' && !subtabId) subtabId = 'progress-overview';

    document.querySelectorAll('.page-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${sectionName}`);
    });
    document.querySelectorAll('.nav-btn, .bottom-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === sectionName);
    });

    if (subtabId) {
      activateSubtab(sectionName, subtabId);
    }

    renderActiveSection();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function activateSubtab(sectionName, subtabId) {
    const section = document.getElementById(`section-${sectionName}`);
    if (!section) return;
    if (sectionName === 'progress' && subtabId !== 'progress-health') {
      uiState.healthDetail = '';
      document.getElementById('progress-health-detail').classList.add('hidden');
      document.getElementById('progress-health-grid').classList.remove('hidden');
    }
    section.querySelectorAll('.subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.subtab === subtabId);
    });
    section.querySelectorAll('.subtab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `subtab-${subtabId}`);
    });
  }

  function renderHeaderGreeting() {
    const el = document.getElementById('header-greeting');
    if (!el) return;
    el.textContent = state.profile.name
      ? `${state.profile.name} · Health Record`
      : 'Personal Health Record';
  }

  function renderActiveSection() {
    renderHeaderGreeting();
    switch (uiState.activeSection) {
      case 'home':
        renderHome();
        break;
      case 'workouts':
        renderWorkouts();
        break;
      case 'calendar':
        renderCalendar();
        break;
      case 'progress':
        renderProgress();
        break;
      case 'profile':
        renderProfile();
        break;
    }
  }

  // -------------------- Data Aggregation Helpers --------------------

  function getLatestWeightEntry() {
    if (!state.weights.length) return null;
    const sorted = [...state.weights].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    return sorted[0];
  }

  function getHealthLogForDate(dateISO) {
    return state.healthLogs[dateISO] || { water: null, sleep: null, steps: null };
  }

  function ensureHealthLog(dateISO) {
    if (!state.healthLogs[dateISO]) {
      state.healthLogs[dateISO] = { water: null, sleep: null, steps: null };
    }
    return state.healthLogs[dateISO];
  }

  function getEquipmentHint(eq) {
    if (eq === 'Dumbbell') return 'Enter weight per hand.';
    if (eq === 'Machine stack') return 'Enter displayed machine-stack weight.';
    if (eq === 'Bodyweight') return 'Weight is optional for bodyweight exercises.';
    return 'Total barbell load (bar + plates).';
  }

  // -------------------- Custom Interactive SVG Chart Engine --------------------

  const tooltipEl = document.getElementById('chart-tooltip');

  function showChartTooltip(evt, html) {
    if (!tooltipEl) return;
    tooltipEl.innerHTML = html;
    tooltipEl.classList.remove('hidden');
    const pad = 12;
    const x = evt.clientX || (evt.touches && evt.touches[0] ? evt.touches[0].clientX : 0);
    const y = evt.clientY || (evt.touches && evt.touches[0] ? evt.touches[0].clientY : 0);
    const rect = tooltipEl.getBoundingClientRect();
    let left = x + pad;
    let top = y - rect.height - pad;
    if (left + rect.width > window.innerWidth - 8) left = x - rect.width - pad;
    if (top < 8) top = y + pad;
    tooltipEl.style.left = `${Math.max(8, left)}px`;
    tooltipEl.style.top = `${Math.max(8, top)}px`;
  }

  function hideChartTooltip() {
    if (tooltipEl) tooltipEl.classList.add('hidden');
  }

  /**
   * Renders an honest, responsive SVG chart (line, bar, or multi-line).
   * Missing points are `null` and rendered as explicit gaps (never coerced to 0).
   */
  function renderSVGChart(containerEl, config) {
    if (!containerEl) return;
    const {
      labels = [],
      dates = [],
      series = [],
      type = 'line',
      targetValue = null,
      emptyMessage = 'No logged data in this date range.',
      yMinZero = false
    } = config;

    const allValidValues = [];
    series.forEach((s) => s.values.forEach((v) => {
      if (v !== null && v !== undefined && Number.isFinite(Number(v))) allValidValues.push(Number(v));
    }));
    if (!allValidValues.length) {
      containerEl.innerHTML = `<div class="empty-state">${esc(emptyMessage)}</div>`;
      return;
    }
    if (targetValue !== null && Number.isFinite(Number(targetValue))) allValidValues.push(Number(targetValue));

    let minVal = Math.min(...allValidValues);
    let maxVal = Math.max(...allValidValues);
    if (yMinZero && minVal > 0) minVal = 0;
    if (minVal === maxVal) {
      const delta = minVal === 0 ? 10 : Math.abs(minVal) * 0.12;
      minVal = yMinZero ? 0 : minVal - delta;
      maxVal += delta;
    } else {
      const padding = (maxVal - minVal) * 0.1;
      minVal = yMinZero ? Math.max(0, minVal - padding) : minVal - padding;
      maxVal += padding;
    }

    const measuredWidth = containerEl.clientWidth;
    const measuredHeight = containerEl.clientHeight;
    const width = measuredWidth > 0 && measuredHeight > 0 ? measuredWidth : 560;
    const height = measuredWidth > 0 && measuredHeight > 0 ? measuredHeight : 216;
    const compact = width < 420;
    const padL = compact ? 42 : 48, padR = compact ? 10 : 16, padT = 18, padB = compact ? 34 : 36;
    const plotW = width - padL - padR, plotH = height - padT - padB;
    const count = Math.max(labels.length, ...series.map((s) => s.values.length), 0);
    const timestamps = dates.map((date) => {
      const time = Date.parse(String(date) + 'T00:00:00');
      return Number.isFinite(time) ? time : null;
    });
    const validTimes = timestamps.filter((time) => time !== null);
    const firstTime = validTimes.length ? Math.min(...validTimes) : null;
    const lastTime = validTimes.length ? Math.max(...validTimes) : null;
    const hasDateAxis = timestamps.length === count && firstTime !== null && lastTime !== null && lastTime > firstTime;

    const xPos = (i) => {
      if (count <= 1) return padL + plotW / 2;
      if (type === 'bar' || !hasDateAxis) {
        return padL + (i / Math.max(1, count - 1)) * plotW;
      }
      const time = timestamps[i];
      return time === null ? padL + (i / (count - 1)) * plotW
        : padL + ((time - firstTime) / (lastTime - firstTime)) * plotW;
    };
    const yPos = (value) => padT + plotH - ((value - minVal) / (maxVal - minVal || 1)) * plotH;

    let gridSvg = '';
    for (let t = 0; t <= 4; t++) {
      const value = minVal + ((maxVal - minVal) * t) / 4;
      const y = yPos(value);
      const formatted = Math.abs(value) >= 10000
        ? `${roundNum(value / 1000, 0)}k`
        : `${roundNum(value, Math.abs(maxVal - minVal) < 5 ? 1 : 0)}`;
      gridSvg += `<line x1="${padL}" y1="${y}" x2="${width-padR}" y2="${y}" stroke="var(--border)" stroke-width="1" />
        <text x="${padL-9}" y="${y+3.5}" text-anchor="end" font-size="11" fill="var(--text-muted)">${formatted}</text>`;
    }

    let targetSvg = '';
    if (targetValue !== null && Number.isFinite(Number(targetValue))) {
      const ty = yPos(Number(targetValue));
      targetSvg = `<line x1="${padL}" y1="${ty}" x2="${width-padR}" y2="${ty}" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="3 5" opacity=".65" />
        <text x="${width-padR}" y="${ty-5}" text-anchor="end" font-size="11" fill="var(--text-muted)">Target ${roundNum(targetValue,1)}</text>`;
    }

    let xAxisSvg = '';
    const minTickSpacing = compact ? 58 : 76;
    const maxTicks = Math.max(2, Math.floor(plotW / minTickSpacing) + 1);
    const tickStep = Math.max(1, Math.ceil((count - 1) / Math.max(1, maxTicks - 1)));
    const tickIndices = count <= maxTicks
      ? Array.from({length:count},(_,i)=>i)
      : Array.from(new Set([0, ...Array.from({length:Math.ceil((count-1)/tickStep)},(_,n)=>Math.min(count-1,(n+1)*tickStep)), count-1]));
    tickIndices.forEach((i) => {
      if (!labels[i]) return;
      xAxisSvg += `<text x="${xPos(i)}" y="${height-8}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${esc(labels[i])}</text>`;
    });

    let seriesSvg = '', hitSvg = '';
    if (type === 'bar' && series.length === 1) {
      const s = series[0];
      const slot = plotW / Math.max(count,1);
      const barW = Math.max(3,Math.min(22,slot*.58));
      const baseY = yPos(Math.max(0,minVal));
      s.values.forEach((value,i) => {
        if (value === null || value === undefined || !Number.isFinite(Number(value))) return;
        const x=xPos(i), y=yPos(Number(value)), barH=Math.max(2,baseY-y);
        seriesSvg += `<rect x="${x-barW/2}" y="${y}" width="${barW}" height="${barH}" rx="3" fill="${s.color}" opacity=".82" />`;
        const meta=s.meta&&s.meta[i]?`<br>${esc(s.meta[i])}`:'';
        const tip=`<strong>${esc(labels[i]||'')}</strong><br>${esc(s.name)}: ${roundNum(Number(value),1)} ${esc(s.unit||'')}${meta}`;
        hitSvg += `<rect class="chart-hit" data-tip="${esc(tip)}" x="${x-slot/2}" y="${padT}" width="${slot}" height="${plotH}" fill="transparent" style="cursor:pointer" />`;
      });
    } else {
      series.forEach((s) => {
        let segment=[];
        const flush=()=>{
          if(segment.length>=2){
            let path=`M ${segment[0].x.toFixed(1)} ${segment[0].y.toFixed(1)}`;
            for(let i=1;i<segment.length;i++){
              const prev=segment[i-1],cur=segment[i];
              const mid=(prev.x+cur.x)/2;
              path += ` C ${mid.toFixed(1)} ${prev.y.toFixed(1)}, ${mid.toFixed(1)} ${cur.y.toFixed(1)}, ${cur.x.toFixed(1)} ${cur.y.toFixed(1)}`;
            }
            seriesSvg += `<path d="${path}" fill="none" stroke="${s.color}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" />`;
          }
          segment=[];
        };
        s.values.forEach((value,i)=>{
          if(value===null||value===undefined||!Number.isFinite(Number(value))){flush();return;}
          const point={x:xPos(i),y:yPos(Number(value)),value:Number(value)};
          segment.push(point);
          seriesSvg += `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="2.5" fill="${s.color}" stroke="var(--surface)" stroke-width="1.4" />`;
          const meta=s.meta&&s.meta[i]?`<br>${esc(s.meta[i])}`:'';
          const tip=`<strong>${esc(labels[i]||'')}</strong><br>${esc(s.name)}: ${roundNum(point.value,1)} ${esc(s.unit||'')}${meta}`;
          hitSvg += `<circle class="chart-hit" data-tip="${esc(tip)}" cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="10" fill="transparent" style="cursor:pointer" />`;
        });
        flush();
      });
    }

    const legendHtml = series.length>1
      ? `<div class="chart-legend">${series.map((s)=>`<span><span class="legend-dot" style="background:${s.color}"></span>${esc(s.name)}</span>`).join('')}</div>`
      : '';
    containerEl.innerHTML = `${legendHtml}<svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Chart showing ${esc(series.map(s=>s.name).join(', '))}">
      ${gridSvg}${targetSvg}${seriesSvg}${xAxisSvg}${hitSvg}
    </svg>`;
    containerEl.querySelectorAll('.chart-hit').forEach((el)=>{
      el.addEventListener('mouseenter',(event)=>showChartTooltip(event,el.dataset.tip));
      el.addEventListener('mousemove',(event)=>showChartTooltip(event,el.dataset.tip));
      el.addEventListener('mouseleave',hideChartTooltip);
      el.addEventListener('click',(event)=>{showChartTooltip(event,el.dataset.tip);setTimeout(hideChartTooltip,2600);});
    });
  }


  // -------------------- CALENDAR --------------------

  function calendarHasRecordedActivity(dateISO) {
    const daily = state.workoutChecklists[dateISO];
    const health = state.healthLogs[dateISO];
    return Boolean(
      (daily && (daily.touched === true || daily.status === 'missed' || daily.status === 'completed')) ||
      (health && ['water', 'sleep', 'steps'].some((key) => health[key] !== null && health[key] !== undefined)) ||
      (state.weights || []).some((entry) => entry.date === dateISO) ||
      (state.photos || []).some((entry) => entry.date === dateISO)
    );
  }

  function renderCalendar() {
    const monthParts = (uiState.calendarMonth || getTodayISO().slice(0, 7)).split('-').map(Number);
    const year = monthParts[0], month = monthParts[1] - 1;
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mondayOffset = (first.getDay() + 6) % 7;
    const today = getTodayISO();
    const selected = uiState.calendarDate || today;
    document.getElementById('calendar-month-label').textContent = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const cells = [];
    for (let i = 0; i < mondayOffset; i++) cells.push('<span class="calendar-day calendar-day-empty" aria-hidden="true"></span>');
    for (let day = 1; day <= daysInMonth; day++) {
      const dateISO = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const active = calendarHasRecordedActivity(dateISO);
      const classes = ['calendar-day'];
      if (dateISO === selected) classes.push('is-selected');
      if (dateISO === today) classes.push('is-today');
      cells.push('<button type="button" class="' + classes.join(' ') + '" data-calendar-date="' + dateISO + '" aria-label="' + esc(formatDisplayDate(dateISO)) + (active ? ', recorded activity' : '') + '" aria-pressed="' + String(dateISO === selected) + '"><span>' + day + '</span>' + (active ? '<i class="calendar-activity-dot" aria-hidden="true"></i>' : '') + '</button>');
    }
    while (cells.length % 7) cells.push('<span class="calendar-day calendar-day-empty" aria-hidden="true"></span>');
    document.getElementById('calendar-month-grid').innerHTML = cells.join('');
    document.getElementById('calendar-month-grid').querySelectorAll('[data-calendar-date]').forEach((button) => {
      button.addEventListener('click', () => {
        uiState.calendarDate = button.dataset.calendarDate;
        renderCalendar();
      });
    });
    document.getElementById('calendar-summary-heading').textContent = 'Daily Summary';
    document.getElementById('calendar-summary-date').textContent = formatDisplayDate(selected);
    renderCalendarDaySummary(selected);
  }

  function renderCalendarDaySummary(dateISO) {
    const plan = getWorkoutPlanForDate(dateISO);
    const total = Array.isArray(plan.exercises) ? plan.exercises.length : 0;
    const daily = state.workoutChecklists[dateISO] || { completed: [], touched: false };
    const completed = new Set(Array.isArray(daily.completed) ? daily.completed : []);
    const done = total ? plan.exercises.filter((exercise) => completed.has(exercise.scheduleId)).length : 0;
    const health = getHealthLogForDate(dateISO);
    const targets = getHomeTargets();
    const scores = [];
    const rows = [];

    if (plan.type !== 'rest' && total > 0) {
      const workoutRecorded = daily.touched === true || daily.status === 'missed' || daily.status === 'completed';
      const workoutPct = workoutRecorded ? Math.round(done / total * 100) : null;
      if (workoutPct !== null) scores.push(workoutPct);
      rows.push('<div class="calendar-summary-row"><span>Workout</span><strong>' + (workoutRecorded ? done + ' / ' + total + ' exercises · ' + workoutPct + '%' : 'Not recorded') + '</strong></div>');
    } else {
      rows.push('<div class="calendar-summary-row"><span>Workout</span><strong>Rest day · not scored</strong></div>');
    }

    const healthMetrics = [
      { key: 'water', label: 'Water', target: targets.water, unit: state.profile.waterUnit === 'L' ? 'L' : 'ml', format: (v) => formatWater(v, state.profile.waterUnit) },
      { key: 'sleep', label: 'Sleep', target: targets.sleep, unit: 'hrs', format: (v) => roundNum(v, 1) + ' hrs' },
      { key: 'steps', label: 'Steps', target: targets.steps, unit: 'steps', format: (v) => Number(v).toLocaleString() }
    ];
    healthMetrics.forEach((metric) => {
      const value = health[metric.key];
      const recorded = value !== null && value !== undefined && Number.isFinite(Number(value));
      if (recorded) scores.push(Math.min(100, Math.max(0, Math.round(Number(value) / metric.target * 100))));
      rows.push('<div class="calendar-summary-row"><span>' + metric.label + '</span><strong>' + (recorded ? metric.format(value) + ' <small>· ' + Math.round(Number(value) / metric.target * 100) + '% of target</small>' : 'Not recorded') + '</strong></div>');
    });

    const weights = (state.weights || []).filter((entry) => entry.date === dateISO);
    rows.push('<div class="calendar-summary-row"><span>Body weight</span><strong>' + (weights.length ? weights.map((entry) => esc(entry.weight) + ' ' + esc(entry.unit || state.profile.weightUnit)).join(', ') : 'Not recorded') + '</strong></div>');
    const photos = (state.photos || []).filter((entry) => entry.date === dateISO);
    rows.push('<div class="calendar-summary-row"><span>Progress photos</span><strong>' + (photos.length ? photos.length + (photos.length === 1 ? ' photo' : ' photos') : 'None') + '</strong></div>');

    const score = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null;
    const applicableCount = healthMetrics.length + (plan.type !== 'rest' && total > 0 ? 1 : 0);
    const scoreHtml = '<div class="calendar-score-panel"><div><span class="calendar-score-label">Recorded-metric average</span><strong>' + (score === null ? '—' : score + '%') + '</strong></div><div class="calendar-score-coverage"><span class="calendar-score-label">Data coverage</span><strong>' + scores.length + ' / ' + applicableCount + '</strong><small>applicable metrics recorded</small></div><p>' + (score === null ? 'No scored metrics recorded for this date. The average excludes missing data.' : 'Average of recorded metrics only. Missing metrics are not counted as zero.') + '</p></div>';
    document.getElementById('calendar-day-summary').innerHTML = scoreHtml + '<div class="calendar-summary-list">' + rows.join('') + '</div>';
  }

  // -------------------- SECTION 1: HOME DASHBOARD --------------------

  function isGymModeNow() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 12;
  }

  function renderHomeClock() {
    const now = new Date();
    const timeEl = document.getElementById("home-current-time");
    const dateEl = document.getElementById("home-current-date");
    if (timeEl) timeEl.textContent = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  }

  function ensureScheduleExerciseIds() {
    let changed = false;
    const plans = [...Object.values(state.schedule || {}), ...Object.values(state.workoutOverrides || {})];
    plans.forEach((plan) => {
      if (!plan || !Array.isArray(plan.exercises)) return;
      plan.exercises.forEach((exercise) => {
        if (!exercise.scheduleId) { exercise.scheduleId = generateId("planex"); changed = true; }
      });
    });
    if (changed) saveState();
  }

  function getWorkoutPlanForDate(dateISO) {
    const daily = state.workoutChecklists && state.workoutChecklists[dateISO];
    if (daily && daily.planSnapshot) return { ...daily.planSnapshot, isOverride: Boolean(daily.planSnapshot.isOverride) };
    const override = state.workoutOverrides && state.workoutOverrides[dateISO];
    if (override) return { ...override, isOverride: true };
    const weekday = String(getWeekdayFromISO(dateISO));
    const plan = state.schedule[weekday] || { title: '', exercises: [] };
    return { ...plan, type: plan.exercises && plan.exercises.length ? 'custom' : 'rest', isOverride: false };
  }

  function getHomeTargets() {
    return {
      water: Number(state.targets.water) > 0 ? Number(state.targets.water) : 2500,
      sleep: Number(state.targets.sleep) > 0 ? Number(state.targets.sleep) : 7,
      steps: Number(state.targets.steps) > 0 ? Number(state.targets.steps) : 7000
    };
  }

  function getWorkoutCompletionPercent(dateISO) {
    const plan = getWorkoutPlanForDate(dateISO);
    if (plan.type === 'rest' || !Array.isArray(plan.exercises) || !plan.exercises.length) return null;
    const daily = state.workoutChecklists[dateISO];
    if (!daily || daily.touched !== true || !Array.isArray(daily.completed)) return null;
    const completed = new Set(daily.completed);
    const count = plan.exercises.filter((exercise) => completed.has(exercise.scheduleId)).length;
    return Math.round((count / plan.exercises.length) * 100);
  }

  function getHomeTrendSeries(days) {
    const dates = [];
    for (let i = days - 1; i >= 0; i--) dates.push(shiftISODate(uiState.homeDate, -i));
    const targets = getHomeTargets();
    return {
      dates: dates,
      labels: dates.map((dateISO) => formatShortDate(dateISO)),
      workoutValues: dates.map((dateISO) => getWorkoutCompletionPercent(dateISO)),
      waterValues: dates.map((dateISO) => {
        const log = state.healthLogs[dateISO];
        return log && log.water !== null && log.water !== undefined
          ? Math.min(100, Math.round((Number(log.water) / targets.water) * 100))
          : null;
      }),
      sleepValues: dates.map((dateISO) => {
        const log = state.healthLogs[dateISO];
        return log && log.sleep !== null && log.sleep !== undefined
          ? Math.min(100, Math.round((Number(log.sleep) / targets.sleep) * 100))
          : null;
      })
    };
  }

  function renderHome() {
    ensureScheduleExerciseIds();
    const dateISO = uiState.homeDate;
    const gymMode = isGymModeNow();
    uiState.homeMode = gymMode ? "gym" : "normal";

    document.getElementById("home-date-picker").value = dateISO;
    document.getElementById("home-date-label").textContent = "Selected date · " + formatDisplayDate(dateISO);
    renderHomeClock();

    document.getElementById("home-gym-mode").classList.toggle("hidden", !gymMode);
    document.getElementById("home-normal-mode").classList.toggle("hidden", gymMode);
    document.getElementById("quick-workout-action").classList.toggle("hidden", !gymMode);
    const detailOpen = uiState.homeTrendDetailOpen && !gymMode;
    document.getElementById("home-dashboard-view").classList.toggle("hidden", detailOpen);
    document.getElementById("home-trends-detail").classList.toggle("hidden", !detailOpen);

    if (gymMode) renderHomeGymMode(dateISO);
    else renderHomeNormalMode(dateISO);
  }

  function renderHomeGymMode(dateISO) {
    const plan = getWorkoutPlanForDate(dateISO);
    const weekday = String(getWeekdayFromISO(dateISO));
    const note = document.getElementById("home-gym-date-note");
    const container = document.getElementById("home-gym-workout");
    document.getElementById("home-gym-heading").textContent = dateISO === getTodayISO() ? "Today's Workout" : "Scheduled Workout";
    note.textContent = formatDisplayDate(dateISO) + " · " + (plan.title || getWeekdayName(weekday)) + (plan.isOverride ? " · Date override" : "");
    if (plan.type === "rest" || !plan.exercises || !plan.exercises.length) {
      container.innerHTML = '<div class="home-rest-state"><div class="home-rest-icon" aria-hidden="true">✓</div><strong>Rest day</strong><span>' +
        esc(plan.isOverride ? "A rest day was set for this date." : getWeekdayName(weekday) + " is set as a rest day.") +
        '</span><button type="button" class="btn btn-secondary btn-sm" id="home-open-schedule">View workout plan</button></div>';
      document.getElementById("home-open-schedule").addEventListener("click", () => navigateTo("workouts", "workouts-schedule"));
      return;
    }
    const daily = state.workoutChecklists[dateISO] || { completed: [], touched: false };
    const completed = new Set(Array.isArray(daily.completed) ? daily.completed : []);
    const completedCount = plan.exercises.filter((exercise) => completed.has(exercise.scheduleId)).length;
    const total = plan.exercises.length;
    const percent = Math.round((completedCount / total) * 100);
    const rows = plan.exercises.map((exercise) => {
      const id = String(exercise.scheduleId);
      const isDone = completed.has(id);
      return '<label class="home-checklist-row ' + (isDone ? "is-complete" : "") + '">' +
        '<input type="checkbox" data-home-exercise="' + esc(id) + '" ' + (isDone ? "checked" : "") + '>' +
        '<span class="home-checklist-copy"><strong>' + esc(exercise.name || "Exercise") + '</strong>' +
        '<span>' + (Number(exercise.defaultSets) || 3) + ' sets × ' + (Number(exercise.defaultReps) || 10) + ' reps</span></span>' +
        '<span class="home-checkmark" aria-hidden="true">✓</span></label>';
    }).join("");
    container.innerHTML = '<div class="home-workout-progress"><div class="flex-between"><span class="metric-sub">' +
      completedCount + ' of ' + total + ' exercises completed</span><strong class="home-workout-percent">' + percent +
      '%</strong></div><div class="progress-track"><div class="progress-fill" style="width:' + percent + '%"></div></div></div>' +
      '<div class="home-checklist">' + rows + '</div><div class="home-workout-footer"><span class="metric-sub">Checklist is saved for this date.</span>' +
      '<button type="button" class="link-btn" id="home-open-schedule">Edit this date</button></div>';
    container.querySelectorAll("[data-home-exercise]").forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        captureWorkoutPlanSnapshot(dateISO, plan);
        const current = state.workoutChecklists[dateISO] || { completed: [], touched: false };
        const completedIds = new Set(Array.isArray(current.completed) ? current.completed : []);
        if (checkbox.checked) completedIds.add(checkbox.dataset.homeExercise);
        else completedIds.delete(checkbox.dataset.homeExercise);
        const nextCompleted = Array.from(completedIds);
        const allDone = plan.exercises.every((exercise) => completedIds.has(String(exercise.scheduleId)));
        state.workoutChecklists[dateISO] = { ...current, completed: nextCompleted, touched: true, status: allDone ? "completed" : "in_progress", updatedAt: new Date().toISOString() };
        saveState();
        renderHome();
      });
    });
    document.getElementById("home-open-schedule").addEventListener("click", () => navigateTo("workouts", "workouts-today"));
  }

  function renderHomeNormalMode(dateISO) {
    const log = getHealthLogForDate(dateISO);
    const targets = getHomeTargets();
    const water = log.water;
    const sleep = log.sleep;
    const steps = log.steps;
    const waterPercent = water === null ? null : Math.min(100, Math.round((Number(water) / targets.water) * 100));
    const sleepPercent = sleep === null ? null : Math.min(100, Math.round((Number(sleep) / targets.sleep) * 100));
    const stepsPercent = steps === null ? null : Math.min(100, Math.round((Number(steps) / targets.steps) * 100));
    const latestWeight = getLatestWeightEntry();
    const prefUnit = state.profile.weightUnit;

    document.getElementById("home-water-card").innerHTML =
      '<div class="metric-value">' + (water !== null ? formatWater(water, state.profile.waterUnit) : "—") + '</div>' +
      '<div class="metric-sub">Target: ' + formatWater(targets.water, state.profile.waterUnit) +
      (waterPercent !== null ? " · " + waterPercent + "%" : " · Not recorded") + '</div>' +
      '<div class="progress-track"><div class="progress-fill series-2" style="width:' + (waterPercent === null ? 0 : waterPercent) + '%"></div></div>';

    document.getElementById("home-sleep-card").innerHTML =
      '<div class="metric-value">' + (sleep !== null ? roundNum(sleep, 1) + '<span class="metric-unit">hrs</span>' : "—") + '</div>' +
      '<div class="metric-sub">Target: ' + targets.sleep + ' hrs' +
      (sleepPercent !== null ? " · " + sleepPercent + "%" : " · Not recorded") + '</div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + (sleepPercent === null ? 0 : sleepPercent) + '%"></div></div>';

    document.getElementById("home-steps-card").innerHTML =
      '<div class="metric-value">' + (steps !== null ? Number(steps).toLocaleString() : "—") + '</div>' +
      '<div class="metric-sub">Target: ' + Number(targets.steps).toLocaleString() +
      (stepsPercent !== null ? " · " + stepsPercent + "%" : " · Not recorded") + '</div>' +
      '<div class="progress-track"><div class="progress-fill series-3" style="width:' + (stepsPercent === null ? 0 : stepsPercent) + '%"></div></div>';

    if (latestWeight) {
      const displayWeight = roundNum(convertWeight(latestWeight.weight, latestWeight.unit, prefUnit), 1);
      document.getElementById("home-body-weight-card").innerHTML =
        '<div class="metric-value">' + displayWeight + '<span class="metric-unit">' + prefUnit + '</span></div>' +
        '<div class="metric-sub">Latest record · ' + formatShortDate(latestWeight.date) + '</div>' +
        '<div class="metric-sub">Trend only · no target</div>';
    } else {
      document.getElementById("home-body-weight-card").innerHTML =
        '<div class="metric-value">—</div><div class="metric-sub">No weight recorded yet</div>' +
        '<div class="metric-sub">Trend only · no target</div>';
    }

    renderHomeCombinedChart();
    if (uiState.homeTrendDetailOpen) renderHomeDetailedCharts();
  }

  function renderHomeCombinedChart() {
    const data = getHomeTrendSeries(7);
    renderSVGChart(document.getElementById("home-combined-chart"), {
      labels: data.labels,
      dates: data.dates,
      series: [
        { name: "Workout completion", color: "var(--accent)", values: data.workoutValues, unit: "%" },
        { name: "Water", color: "var(--series-2)", values: data.waterValues, unit: "%" },
        { name: "Sleep", color: "var(--series-4)", values: data.sleepValues, unit: "%" }
      ],
      type: "line",
      targetValue: 100,
      yMinZero: true,
      emptyMessage: "Your trends will appear here as you record workouts, water and sleep."
    });
  }

  function renderHomeDetailedCharts() {
    const data = getHomeTrendSeries(30);
    const common = { labels: data.labels, dates: data.dates, type: "line", targetValue: 100, yMinZero: true };
    renderSVGChart(document.getElementById("home-detail-workout-chart"), {
      ...common,
      series: [{ name: "Workout completion", color: "var(--accent)", values: data.workoutValues, unit: "%" }],
      emptyMessage: "No workout completion records in this period."
    });
    renderSVGChart(document.getElementById("home-detail-water-chart"), {
      ...common,
      series: [{ name: "Water", color: "var(--series-2)", values: data.waterValues, unit: "%" }],
      emptyMessage: "No water records in this period."
    });
    renderSVGChart(document.getElementById("home-detail-sleep-chart"), {
      ...common,
      series: [{ name: "Sleep", color: "var(--series-4)", values: data.sleepValues, unit: "%" }],
      emptyMessage: "No sleep records in this period."
    });
  }

  function updateHomeClock() {
    const nextMode = isGymModeNow() ? "gym" : "normal";
    const quickWorkout = document.getElementById("quick-workout-action");
    if (quickWorkout) quickWorkout.classList.toggle("hidden", nextMode !== "gym");
    if (uiState.homeMode && uiState.homeMode !== nextMode && uiState.activeSection === "home") {
      renderHome();
      return;
    }
    renderHomeClock();
  }

  function renderProgressRow(label, current, target, unit, colorClass) {
    const hasTarget = target !== null && target !== undefined && Number(target) > 0;
    const pctRaw = hasTarget ? (current / target) * 100 : 0;
    const pct = Math.min(100, Math.max(0, pctRaw));
    const over = hasTarget && current > target;
    const rem = hasTarget ? roundNum(target - current, 1) : null;
    const numsText = hasTarget
      ? `${current} / ${target} ${unit} (${Math.round(pctRaw)}% · ${rem >= 0 ? `${rem} left` : `${Math.abs(rem)} over`})`
      : `${current} ${unit} (no target)`;

    return `
      <div class="progress-item">
        <div class="progress-item-header">
          <span class="progress-item-name">${esc(label)}</span>
          <span class="progress-item-nums">${numsText}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${over ? 'over' : colorClass}" style="width:${hasTarget ? pct : (current > 0 ? 100 : 0)}%"></div>
        </div>
      </div>
    `;
  }

  // -------------------- Quick Log Modals --------------------

  function openQuickWeightModal(existingEntry = null, defaultDate = getTodayISO()) {
    const prefUnit = existingEntry ? existingEntry.unit : state.profile.weightUnit;
    const defaultHeight = existingEntry ? (existingEntry.heightCm || '') : (state.profile.heightCm || '');
    const minWeight = prefUnit === 'lb' ? 44 : 20;
    const maxWeight = prefUnit === 'lb' ? 770 : 350;
    openModal({
      title: existingEntry ? 'Edit Body Weight' : 'Log Body Weight',
      bodyHtml: `
        <form id="modal-weight-form" class="form-stack">
          <div class="form-row-2">
            <div class="form-group">
              <label for="mw-date">Date</label>
              <input type="date" id="mw-date" value="${esc(existingEntry ? existingEntry.date : defaultDate)}" required>
            </div>
            <div class="form-group">
              <label for="mw-unit">Unit</label>
              <select id="mw-unit">
                <option value="kg" ${prefUnit === 'kg' ? 'selected' : ''}>kg</option>
                <option value="lb" ${prefUnit === 'lb' ? 'selected' : ''}>lb</option>
              </select>
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="mw-weight">Body Weight</label>
              <input type="number" id="mw-weight" step="0.1" min="${minWeight}" max="${maxWeight}" value="${existingEntry ? existingEntry.weight : ''}" placeholder="e.g. 74.5" required>
            </div>
            <div class="form-group">
              <label for="mw-height">Height for BMI (cm, optional)</label>
              <input type="number" id="mw-height" step="0.1" min="50" max="260" value="${defaultHeight}" placeholder="From Profile">
            </div>
          </div>
        </form>
      `,
      footerButtons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
        { label: existingEntry ? 'Update Weight' : 'Save Weight', className: 'btn-primary', type: 'submit', form: 'modal-weight-form' }
      ],
      onOpen: (body) => {
        const form = body.querySelector('#modal-weight-form');
        const unitSelect = body.querySelector('#mw-unit');
        const weightInput = body.querySelector('#mw-weight');
        unitSelect.addEventListener('change', () => {
          const isLb = unitSelect.value === 'lb';
          weightInput.min = isLb ? '44' : '20';
          weightInput.max = isLb ? '770' : '350';
        });
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const date = body.querySelector('#mw-date').value;
          const weight = parseOptionalNumber(weightInput.value);
          const unit = unitSelect.value;
          const heightValue = body.querySelector('#mw-height').value;
          const heightCm = parseOptionalNumber(heightValue);
          const min = unit === 'lb' ? 44 : 20;
          const max = unit === 'lb' ? 770 : 350;
          if (!date || weight === null || weight < min || weight > max) {
            showToast('Enter a valid date and a weight within the allowed range.', true);
            return;
          }
          if (heightValue !== '' && (heightCm === null || heightCm < 50 || heightCm > 260)) {
            showToast('Height must be between 50 and 260 cm.', true);
            return;
          }
          if (existingEntry) {
            existingEntry.date = date;
            existingEntry.weight = weight;
            existingEntry.unit = unit;
            existingEntry.heightCm = heightCm;
          } else {
            state.weights.push({ id: generateId('wt'), date, weight, unit, heightCm: heightCm !== null ? heightCm : state.profile.heightCm });
          }
          if (heightCm !== null && !state.profile.heightCm) state.profile.heightCm = heightCm;
          saveState();
          closeModal(true);
          renderActiveSection();
          showToast('Body weight saved.');
        });
      }
    });
  }

  function openQuickHealthModal(type, dateISO = getTodayISO()) {
    const existing = getHealthLogForDate(dateISO);
    const waterUnit = state.profile.waterUnit === 'L' ? 'L' : 'ml';
    const toDisplayWater = (ml) => ml === null || ml === undefined ? '' : waterUnit === 'L' ? roundNum(Number(ml) / 1000, 2) : Math.round(Number(ml));
    const toStoredWater = (value) => waterUnit === 'L' ? Number(value) * 1000 : Number(value);
    const meta = {
      water: { title: 'Log Water Intake', label: 'Total Water (' + waterUnit + ')', step: waterUnit === 'L' ? '0.05' : '50', max: waterUnit === 'L' ? '20' : '20000', placeholder: waterUnit === 'L' ? 'e.g. 2.5' : 'e.g. 2500', value: toDisplayWater(existing.water) },
      sleep: { title: 'Log Sleep Duration', label: 'Sleep Duration (hours)', step: '0.25', max: '24', placeholder: 'e.g. 7.5', value: existing.sleep },
      steps: { title: 'Log Daily Steps', label: 'Daily Steps', step: '1', max: '200000', placeholder: 'e.g. 8500', value: existing.steps }
    }[type];

    openModal({
      title: meta.title,
      bodyHtml: `
        <form id="modal-health-form" class="form-stack">
          <div class="form-group">
            <label for="mh-date">Date</label>
            <input type="date" id="mh-date" value="${esc(dateISO)}" required>
          </div>
          <div class="form-group">
            <label for="mh-value">${meta.label}</label>
            <input type="number" id="mh-value" min="0" max="${meta.max}" step="${meta.step}" value="${meta.value !== null && meta.value !== undefined ? meta.value : ''}" placeholder="${meta.placeholder}">
          </div>
          <p class="card-note">Enter 0 to record zero. Leave blank to remove this metric for the selected date.</p>
        </form>
      `,
      footerButtons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
        { label: 'Save', className: 'btn-primary', type: 'submit', form: 'modal-health-form' }
      ],
      onOpen: (body) => {
        const form = body.querySelector('#modal-health-form');
        const dateInput = body.querySelector('#mh-date');
        const valueInput = body.querySelector('#mh-value');
        dateInput.addEventListener('change', () => {
          if (!dateInput.value) { valueInput.value = ''; return; }
          const saved = getHealthLogForDate(dateInput.value)[type];
          valueInput.value = type === 'water' ? toDisplayWater(saved) : (saved === null || saved === undefined ? '' : saved);
        });
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const date = dateInput.value;
          const rawValue = valueInput.value;
          const inputValue = parseOptionalNumber(rawValue);
          if (!date) { showToast('Please select a date.', true); return; }
          if (rawValue !== '' && (inputValue === null || inputValue < 0 || inputValue > Number(meta.max))) {
            showToast('Enter a valid value within the allowed range.', true);
            return;
          }
          const storedValue = inputValue === null ? null : (type === 'water' ? toStoredWater(inputValue) : inputValue);
          const log = ensureHealthLog(date);
          log[type] = storedValue;
          if (log.water === null && log.sleep === null && log.steps === null) delete state.healthLogs[date];
          saveState();
          closeModal(true);
          renderActiveSection();
          showToast(`${meta.title.replace('Log ', '')} saved.`);
        });
      }
    });
  }

  // -------------------- SECTION 2: WORKOUTS --------------------

  function startWorkoutForDate(dateISO, loadScheduled = false) {
    navigateTo('workouts', 'workouts-log');
    resetWorkoutForm(dateISO);
    if (loadScheduled) {
      loadWeekdayScheduleIntoForm();
    }
  }

  function resetWorkoutForm(dateISO = getTodayISO()) {
    document.getElementById('workout-edit-id').value = '';
    document.getElementById('workout-form-title').textContent = 'Log Workout Session';
    document.getElementById('workout-submit-btn').textContent = 'Save Workout';
    document.getElementById('workout-cancel-edit').classList.add('hidden');
    document.getElementById('workout-date').value = dateISO;
    document.getElementById('workout-title').value = '';
    document.getElementById('workout-notes').value = '';
    const rowsEl = document.getElementById('workout-exercise-rows');
    rowsEl.innerHTML = '';
    addWorkoutExerciseRow();
  }

  function addWorkoutExerciseRow(prefill = null) {
    const rowsEl = document.getElementById('workout-exercise-rows');
    const row = document.createElement('div');
    row.className = 'exercise-row-card';
    const prefUnit = prefill && prefill.unit ? prefill.unit : state.profile.weightUnit;
    const eq = prefill && prefill.equipment ? prefill.equipment : (state.exercises[0] ? state.exercises[0].equipment : 'Barbell');

    const optionsHtml = state.exercises
      .map((ex) => `<option value="${esc(ex.name)}" data-eq="${esc(ex.equipment)}" ${prefill && prefill.name === ex.name ? 'selected' : ''}>${esc(ex.name)} (${esc(ex.equipment)})</option>`)
      .join('');

    const isCustomName = prefill && prefill.name && !state.exercises.some((e) => e.name === prefill.name);

    row.innerHTML = `
      <div class="exercise-row-head">
        <span class="exercise-hint">${esc(getEquipmentHint(eq))}</span>
        <button type="button" class="btn btn-ghost btn-sm btn-remove-ex-row">Remove</button>
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label>Exercise</label>
          <select class="ex-name-select">
            ${optionsHtml}
            ${isCustomName ? `<option value="${esc(prefill.name)}" selected>${esc(prefill.name)}</option>` : ''}
          </select>
        </div>
        <div class="form-group">
          <label>Equipment</label>
          <select class="ex-eq-select">
            ${EQUIPMENT_TYPES.map((t) => `<option value="${t}" ${t === eq ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row-4">
        <div class="form-group">
          <label>Sets</label>
          <input type="number" class="ex-sets-input" min="1" max="100" step="1" value="${prefill ? prefill.sets : 3}" required>
        </div>
        <div class="form-group">
          <label>Reps</label>
          <input type="number" class="ex-reps-input" min="1" max="500" step="1" value="${prefill ? prefill.reps : 10}" required>
        </div>
        <div class="form-group">
          <label class="ex-weight-label">${eq === 'Dumbbell' ? 'Weight / hand' : eq === 'Machine stack' ? 'Stack weight' : eq === 'Bodyweight' ? 'Added wt (opt)' : 'Weight'}</label>
          <input type="number" class="ex-weight-input" min="0" step="0.5" value="${prefill && prefill.weight !== null && prefill.weight !== undefined ? prefill.weight : ''}" placeholder="${eq === 'Bodyweight' ? 'Bodyweight' : 'e.g. 60'}">
        </div>
        <div class="form-group">
          <label>Unit</label>
          <select class="ex-unit-select">
            <option value="kg" ${prefUnit === 'kg' ? 'selected' : ''}>kg</option>
            <option value="lb" ${prefUnit === 'lb' ? 'selected' : ''}>lb</option>
          </select>
        </div>
      </div>
    `;

    const nameSel = row.querySelector('.ex-name-select');
    const eqSel = row.querySelector('.ex-eq-select');
    const hintEl = row.querySelector('.exercise-hint');
    const weightLabel = row.querySelector('.ex-weight-label');
    const weightInput = row.querySelector('.ex-weight-input');

    function syncEquipmentUI() {
      const curEq = eqSel.value;
      hintEl.textContent = getEquipmentHint(curEq);
      weightLabel.textContent =
        curEq === 'Dumbbell' ? 'Weight / hand' :
        curEq === 'Machine stack' ? 'Stack weight' :
        curEq === 'Bodyweight' ? 'Added wt (opt)' : 'Weight';
      weightInput.placeholder = curEq === 'Bodyweight' ? 'Bodyweight' : 'e.g. 60';
    }

    nameSel.addEventListener('change', () => {
      const opt = nameSel.selectedOptions[0];
      if (opt && opt.dataset.eq) {
        eqSel.value = opt.dataset.eq;
        syncEquipmentUI();
      }
    });

    eqSel.addEventListener('change', syncEquipmentUI);

    row.querySelector('.btn-remove-ex-row').addEventListener('click', () => {
      if (rowsEl.children.length <= 1) {
        showToast('A workout session needs at least one exercise.', true);
        return;
      }
      row.remove();
    });

    rowsEl.appendChild(row);
  }

  function loadWeekdayScheduleIntoForm() {
    const dateISO = document.getElementById('workout-date').value || getTodayISO();
    const wd = String(getWeekdayFromISO(dateISO));
    const plan = state.schedule[wd];
    if (!plan || (!plan.title && plan.exercises.length === 0)) {
      showToast(`No workout scheduled for ${getWeekdayName(wd)}. Configure one in the Schedule tab.`);
      return;
    }
    document.getElementById('workout-title').value = plan.title || `${getWeekdayName(wd)} Session`;
    const rowsEl = document.getElementById('workout-exercise-rows');
    rowsEl.innerHTML = '';
    if (plan.exercises.length === 0) {
      addWorkoutExerciseRow();
    } else {
      plan.exercises.forEach((ex) => {
        addWorkoutExerciseRow({
          name: ex.name,
          equipment: ex.equipment,
          sets: ex.defaultSets || 3,
          reps: ex.defaultReps || 10,
          weight: '',
          unit: state.profile.weightUnit
        });
      });
    }
    showToast(`Loaded ${getWeekdayName(wd)} schedule.`);
  }

  function handleWorkoutFormSubmit(e) {
    e.preventDefault();
    const date = document.getElementById('workout-date').value;
    const title = document.getElementById('workout-title').value.trim();
    const notes = document.getElementById('workout-notes').value.trim();
    const editId = document.getElementById('workout-edit-id').value;

    if (!date) {
      showToast('Please choose a workout date.', true);
      return;
    }

    const rows = Array.from(document.querySelectorAll('#workout-exercise-rows .exercise-row-card'));
    const exercises = [];
    for (const row of rows) {
      const name = row.querySelector('.ex-name-select').value;
      const equipment = row.querySelector('.ex-eq-select').value;
      const sets = parseOptionalNumber(row.querySelector('.ex-sets-input').value);
      const reps = parseOptionalNumber(row.querySelector('.ex-reps-input').value);
      const weight = parseOptionalNumber(row.querySelector('.ex-weight-input').value);
      const unit = row.querySelector('.ex-unit-select').value;

      if (!name || sets === null || sets <= 0 || reps === null || reps <= 0) {
        showToast('Each exercise requires valid sets and repetitions.', true);
        return;
      }
      if (equipment !== 'Bodyweight' && (weight === null || weight < 0)) {
        showToast(`Please enter a weight for ${name} (${equipment}).`, true);
        return;
      }
      exercises.push({ name, equipment, sets, reps, weight: weight !== null ? weight : null, unit });
    }

    if (editId) {
      const target = state.workouts.find((w) => w.id === editId);
      if (target) {
        target.date = date;
        target.weekday = getWeekdayFromISO(date);
        target.title = title || `${getWeekdayName(target.weekday)} Workout`;
        target.exercises = exercises;
        target.notes = notes;
      }
      showToast('Workout session updated.');
    } else {
      const weekday = getWeekdayFromISO(date);
      state.workouts.push({
        id: generateId('wk'),
        date,
        weekday,
        title: title || `${getWeekdayName(weekday)} Workout`,
        exercises,
        notes
      });
      showToast('Workout session saved.');
    }

    saveState();
    resetWorkoutForm(getTodayISO());
    renderWorkouts();
  }

  function renderWorkouts() {
    const dateInput = document.getElementById('workout-selected-date');
    if (!dateInput.value) dateInput.value = uiState.workoutDate || getTodayISO();
    uiState.workoutDate = dateInput.value;
    renderWorkoutDay(dateInput.value);
    renderWorkoutSchedule();
    renderWeekdayComparison();
    renderExerciseLibrary();
  }

  function renderWorkoutDay(dateISO) {
    const plan = getWorkoutPlanForDate(dateISO);
    const container = document.getElementById('workout-daily-content');
    const weekday = getWeekdayName(getWeekdayFromISO(dateISO));
    const daily = state.workoutChecklists[dateISO] || { completed: [], touched: false };
    const completed = new Set(Array.isArray(daily.completed) ? daily.completed : []);
    const total = plan.exercises ? plan.exercises.length : 0;
    const done = total ? plan.exercises.filter((ex) => completed.has(ex.scheduleId)).length : 0;
    const percent = total ? Math.round(done / total * 100) : 0;
    const status = daily.status || (total && done === total ? 'completed' : daily.touched ? 'in_progress' : '');
    const canMarkMissed = dateISO <= getTodayISO();
    const overrideLabel = plan.isOverride ? '<span class="badge badge-accent">Date-specific plan</span>' : '';
    const editButton = '<button type="button" class="btn btn-secondary btn-sm" id="workout-edit-date">Edit this date</button>';
    if (plan.type === 'rest' || !total) {
      container.innerHTML = '<div class="workout-day-heading"><div><div class="list-item-title">' + esc(weekday) +
        ' · ' + esc(formatDisplayDate(dateISO)) + '</div><p class="card-note">No workout planned for this date.</p></div>' + overrideLabel + '</div>' +
        '<div class="workout-rest-panel"><strong>Rest day</strong><span>Recovery is part of the plan. You can set a one-day workout without changing your weekly schedule.</span>' +
        '<div class="btn-group"><button type="button" class="btn btn-primary btn-sm" id="workout-edit-date">Change this date</button>' +
        (plan.isOverride ? '<button type="button" class="btn btn-ghost btn-sm" id="workout-clear-override">Remove date override</button>' : '') + '</div></div>';
    } else {
      const rows = plan.exercises.map((ex) => {
        const id = String(ex.scheduleId);
        const checked = completed.has(id);
        return '<label class="workout-check-row ' + (checked ? 'is-complete' : '') + '">' +
          '<input type="checkbox" data-workout-check="' + esc(id) + '" ' + (checked ? 'checked' : '') + '>' +
          '<span class="workout-check-copy"><strong>' + esc(ex.name) + '</strong><small>' +
          (Number(ex.defaultSets) || 3) + ' sets × ' + (Number(ex.defaultReps) || 10) + ' reps' +
          (ex.equipment ? ' · ' + esc(ex.equipment) : '') + '</small></span><span class="workout-check-tick">✓</span></label>';
      }).join('');
      container.innerHTML = '<div class="workout-day-heading"><div><div class="list-item-title">' + esc(plan.title || weekday + ' Workout') +
        '</div><p class="card-note">' + esc(formatDisplayDate(dateISO)) + ' · ' + done + ' of ' + total + ' completed</p></div>' +
        '<div class="workout-day-badges">' + overrideLabel + (status === 'missed' ? '<span class="badge badge-warning">Marked missed</span>' : '') + '</div></div>' +
        '<div class="workout-progress-row"><div class="progress-track"><div class="progress-fill" style="width:' + percent + '%"></div></div><strong>' + percent + '%</strong></div>' +
        '<div class="workout-checklist">' + rows + '</div>' +
        '<div class="workout-day-actions">' + editButton +
        (plan.isOverride ? '<button type="button" class="btn btn-ghost btn-sm" id="workout-clear-override">Remove date override</button>' : '') +
        (canMarkMissed ? '<button type="button" class="btn btn-ghost btn-sm" id="workout-mark-missed">' + (status === 'missed' ? 'Undo missed status' : 'Mark day missed') + '</button>' : '') + '</div>';
    }
    container.querySelectorAll('[data-workout-check]').forEach((input) => input.addEventListener('change', () => {
      captureWorkoutPlanSnapshot(dateISO, plan);
      const current = state.workoutChecklists[dateISO] || { completed: [], touched: false };
      const ids = new Set(Array.isArray(current.completed) ? current.completed : []);
      if (input.checked) ids.add(input.dataset.workoutCheck); else ids.delete(input.dataset.workoutCheck);
      const next = Array.from(ids);
      const nextSet = new Set(next);
      const allDone = plan.exercises.every((ex) => nextSet.has(String(ex.scheduleId)));
      state.workoutChecklists[dateISO] = { ...current, completed: next, touched: true, status: allDone ? 'completed' : 'in_progress', updatedAt: new Date().toISOString() };
      saveState(); renderWorkoutDay(dateISO); renderWeekdayComparison();
    }));
    const edit = document.getElementById('workout-edit-date');
    if (edit) edit.addEventListener('click', () => openDateWorkoutEditor(dateISO));
    const clear = document.getElementById('workout-clear-override');
    if (clear) clear.addEventListener('click', () => {
      confirmAction({ title: 'Remove date override', message: 'Restore the repeating weekday plan for this date? Your saved checklist will remain unchanged.', confirmLabel: 'Restore weekly plan', onConfirm: () => {
        delete state.workoutOverrides[dateISO]; saveState(); renderWorkoutDay(dateISO); renderWorkoutSchedule(); renderHome();
      }});
    });
    const missed = document.getElementById('workout-mark-missed');
    if (missed) missed.addEventListener('click', () => {
      captureWorkoutPlanSnapshot(dateISO, plan);
      const current = state.workoutChecklists[dateISO] || { completed: [], touched: false };
      state.workoutChecklists[dateISO] = { ...current, touched: true, status: current.status === 'missed' ? 'in_progress' : 'missed', updatedAt: new Date().toISOString() };
      saveState(); renderWorkoutDay(dateISO); renderWeekdayComparison();
    });
  }

  function computePersonalRecords() {
    const prefUnit = state.profile.weightUnit;
    const map = {};

    state.workouts.forEach((w) => {
      w.exercises.forEach((ex) => {
        const key = ex.name;
        if (!map[key]) {
          map[key] = {
            name: ex.name,
            equipment: ex.equipment,
            heaviestKg: null,
            heaviestDisplay: null,
            heaviestDate: null,
            highestReps: 0,
            highestRepsDate: null,
            bestSummary: null,
            bestScore: -1,
            sessions: 0
          };
        }
        const rec = map[key];
        rec.sessions += 1;
        const wKg = ex.weight !== null && ex.weight !== '' ? toKg(ex.weight, ex.unit) : null;
        if (wKg !== null && (rec.heaviestKg === null || wKg > rec.heaviestKg)) {
          rec.heaviestKg = wKg;
          rec.heaviestDisplay = `${roundNum(fromKg(wKg, prefUnit), 1)} ${prefUnit}`;
          rec.heaviestDate = w.date;
        }
        if (Number(ex.reps) > rec.highestReps) {
          rec.highestReps = Number(ex.reps);
          rec.highestRepsDate = w.date;
        }
        // Best recorded performance: prioritize highest load*reps if weighted, else highest sets*reps for bodyweight
        const perfScore = wKg !== null && wKg > 0 ? wKg * Number(ex.reps) : Number(ex.sets) * Number(ex.reps);
        if (perfScore > rec.bestScore) {
          rec.bestScore = perfScore;
          const wtTxt = wKg !== null ? ` @ ${roundNum(fromKg(wKg, prefUnit), 1)} ${prefUnit}` : ' (BW)';
          rec.bestSummary = `${ex.sets} × ${ex.reps}${wtTxt} (${formatShortDate(w.date)})`;
        }
      });
    });

    return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
  }

  function renderPersonalRecords() {
    const container = document.getElementById('workout-prs-container');
    const query = (document.getElementById('pr-search-input').value || '').trim().toLowerCase();
    const prs = computePersonalRecords().filter((r) => !query || r.name.toLowerCase().includes(query));

    if (prs.length === 0) {
      container.innerHTML = '<div class="empty-state">Log workouts to automatically track personal records for each exercise.</div>';
      return;
    }

    container.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Exercise</th>
              <th>Equipment</th>
              <th class="table-num">Heaviest Weight</th>
              <th class="table-num">Highest Reps</th>
              <th>Best Recorded Performance</th>
            </tr>
          </thead>
          <tbody>
            ${prs.map((r) => `
              <tr>
                <td><strong>${esc(r.name)}</strong></td>
                <td><span class="badge">${esc(r.equipment)}</span></td>
                <td class="table-num">${r.heaviestDisplay ? `${r.heaviestDisplay}` : 'Bodyweight'}</td>
                <td class="table-num">${r.highestReps}</td>
                <td>${esc(r.bestSummary || '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderLegacyWorkoutSessionComparison() {
    const wdSelect = document.getElementById('compare-weekday-select');
    const curSelect = document.getElementById('compare-current-session');
    const baseSelect = document.getElementById('compare-baseline-session');
    const resultsEl = document.getElementById('weekday-comparison-results');

    const wd = Number(wdSelect.value);
    const matching = state.workouts
      .filter((w) => getWeekdayFromISO(w.date) === wd)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    if (matching.length === 0) {
      curSelect.innerHTML = '<option value="">No sessions</option>';
      baseSelect.innerHTML = '<option value="">No sessions</option>';
      resultsEl.innerHTML = `<div class="empty-state">No workouts logged on ${getWeekdayName(wd)} yet. Log at least two ${getWeekdayName(wd)} sessions to compare performance across weeks.</div>`;
      return;
    }

    const optionsHtml = matching
      .map((w) => `<option value="${esc(w.id)}">${esc(w.date)} — ${esc(w.title)}</option>`)
      .join('');
    curSelect.innerHTML = optionsHtml;
    baseSelect.innerHTML = optionsHtml;

    if (matching.some((w) => w.id === uiState.compareCurrentId)) {
      curSelect.value = uiState.compareCurrentId;
    } else {
      curSelect.value = matching[0].id;
      uiState.compareCurrentId = matching[0].id;
    }

    if (matching.length > 1) {
      if (matching.some((w) => w.id === uiState.compareBaselineId && w.id !== curSelect.value)) {
        baseSelect.value = uiState.compareBaselineId;
      } else {
        const second = matching.find((w) => w.id !== curSelect.value) || matching[0];
        baseSelect.value = second.id;
        uiState.compareBaselineId = second.id;
      }
    } else {
      resultsEl.innerHTML = `
        <div class="empty-state">
          Only one ${getWeekdayName(wd)} session logged (${esc(matching[0].date)}). Log another ${getWeekdayName(wd)} workout to unlock side-by-side comparison.
        </div>
      `;
      return;
    }

    const cur = matching.find((w) => w.id === curSelect.value);
    const base = matching.find((w) => w.id === baseSelect.value);
    if (!cur || !base) return;

    const prefUnit = state.profile.weightUnit;
    const allNames = Array.from(new Set([...cur.exercises.map((e) => e.name), ...base.exercises.map((e) => e.name)]));

    let improved = 0;
    let declined = 0;
    let stable = 0;

    const rowsHtml = allNames.map((exName) => {
      const cEx = cur.exercises.find((e) => e.name === exName);
      const bEx = base.exercises.find((e) => e.name === exName);

      const fmtEx = (ex) => {
        if (!ex) return '—';
        const wConv = ex.weight !== null && ex.weight !== '' ? roundNum(convertWeight(ex.weight, ex.unit, prefUnit), 1) : null;
        return `${ex.sets} × ${ex.reps}${wConv !== null ? ` @ ${wConv} ${prefUnit}` : ' (BW)'}`;
      };

      let deltaTxt = '—';
      let statusBadge = '<span class="badge">New</span>';

      if (cEx && bEx) {
        const cW = cEx.weight !== null && cEx.weight !== '' ? convertWeight(cEx.weight, cEx.unit, prefUnit) : 0;
        const bW = bEx.weight !== null && bEx.weight !== '' ? convertWeight(bEx.weight, bEx.unit, prefUnit) : 0;
        const diffW = roundNum(cW - bW, 1);
        const diffReps = Number(cEx.reps) - Number(bEx.reps);
        const diffSets = Number(cEx.sets) - Number(bEx.sets);

        const parts = [];
        if (diffW !== 0) parts.push(`${diffW > 0 ? '+' : ''}${diffW} ${prefUnit}`);
        if (diffReps !== 0) parts.push(`${diffReps > 0 ? '+' : ''}${diffReps} reps`);
        if (diffSets !== 0) parts.push(`${diffSets > 0 ? '+' : ''}${diffSets} sets`);
        deltaTxt = parts.length ? parts.join(', ') : 'No change';

        if (diffW > 0 || (diffW === 0 && diffReps > 0) || (diffW === 0 && diffReps === 0 && diffSets > 0)) {
          improved++;
          statusBadge = '<span class="badge badge-positive">Improved</span>';
        } else if (diffW < 0 || (diffW === 0 && diffReps < 0) || (diffW === 0 && diffReps === 0 && diffSets < 0)) {
          declined++;
          statusBadge = '<span class="badge badge-danger">Declined</span>';
        } else {
          stable++;
          statusBadge = '<span class="badge">Stable</span>';
        }
      } else if (!cEx && bEx) {
        statusBadge = '<span class="badge badge-warning">Omitted</span>';
      }

      return `
        <tr>
          <td><strong>${esc(exName)}</strong></td>
          <td class="num">${fmtEx(cEx)}</td>
          <td class="num">${fmtEx(bEx)}</td>
          <td class="num">${esc(deltaTxt)}</td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');

    resultsEl.innerHTML = `
      <div class="summary-strip">
        <div class="stat-box"><div class="stat-label">Improved</div><div class="metric-value" style="color:var(--positive)">${improved}</div></div>
        <div class="stat-box"><div class="stat-label">Stable</div><div class="metric-value">${stable}</div></div>
        <div class="stat-box"><div class="stat-label">Declined</div><div class="metric-value" style="color:var(--danger)">${declined}</div></div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Exercise</th>
              <th>${esc(cur.date)}</th>
              <th>${esc(base.date)}</th>
              <th>Change</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderWorkoutHistory() {
    const filterDate = document.getElementById('history-filter-date').value;
    const filterWd = document.getElementById('history-filter-weekday').value;
    const filterExSel = document.getElementById('history-filter-exercise');
    const prevExVal = filterExSel.value;

    const allLoggedNames = Array.from(
      new Set(state.workouts.flatMap((w) => w.exercises.map((e) => e.name)))
    ).sort();
    filterExSel.innerHTML = `<option value="">All exercises</option>${allLoggedNames
      .map((n) => `<option value="${esc(n)}" ${n === prevExVal ? 'selected' : ''}>${esc(n)}</option>`)
      .join('')}`;
    const filterEx = filterExSel.value;

    const filtered = state.workouts
      .filter((w) => {
        if (filterDate && w.date !== filterDate) return false;
        if (filterWd !== '' && String(getWeekdayFromISO(w.date)) !== filterWd) return false;
        if (filterEx && !w.exercises.some((e) => e.name === filterEx)) return false;
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    const container = document.getElementById('workout-history-list');
    if (filtered.length === 0) {
      container.innerHTML = '<div class="empty-state">No workout sessions match the current filters.</div>';
      return;
    }

    container.innerHTML = `<div class="item-list">${filtered
      .map((w) => {
        const wdName = getWeekdayName(getWeekdayFromISO(w.date));
        const totalSets = w.exercises.reduce((s, e) => s + (Number(e.sets) || 0), 0);
        return `
          <div class="list-item">
            <div class="list-item-top">
              <div>
                <div class="list-item-title">${esc(w.title)}</div>
                <div class="list-item-meta">${esc(w.date)} (${wdName}) &middot; ${w.exercises.length} exercises &middot; ${totalSets} sets</div>
              </div>
              <div class="list-item-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-wk-view="${esc(w.id)}">Inspect</button>
                <button type="button" class="btn btn-ghost btn-sm" data-wk-edit="${esc(w.id)}">Edit</button>
                <button type="button" class="btn btn-ghost btn-sm" data-wk-del="${esc(w.id)}">Delete</button>
              </div>
            </div>
            <div class="list-item-meta">${w.exercises.map((e) => esc(e.name)).join(' · ')}</div>
          </div>
        `;
      })
      .join('')}</div>`;

    container.querySelectorAll('[data-wk-view]').forEach((b) => {
      b.addEventListener('click', () => inspectWorkoutModal(b.dataset.wkView));
    });
    container.querySelectorAll('[data-wk-edit]').forEach((b) => {
      b.addEventListener('click', () => editWorkoutSession(b.dataset.wkEdit));
    });
    container.querySelectorAll('[data-wk-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const wk = state.workouts.find((x) => x.id === b.dataset.wkDel);
        if (!wk) return;
        confirmAction({
          title: 'Delete Workout Session',
          message: `Remove "${esc(wk.title)}" on ${esc(wk.date)}? This cannot be undone.`,
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: () => {
            state.workouts = state.workouts.filter((x) => x.id !== wk.id);
            saveState();
            renderWorkouts();
            showToast('Workout deleted.');
          }
        });
      });
    });
  }

  function inspectWorkoutModal(id) {
    const w = state.workouts.find((x) => x.id === id);
    if (!w) return;
    openModal({
      title: `${w.title} — ${w.date}`,
      bodyHtml: `
        <div class="metric-sub">${getWeekdayName(getWeekdayFromISO(w.date))} &middot; ${w.exercises.length} exercises</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Exercise</th><th>Equipment</th><th class="table-num">Sets</th><th class="table-num">Reps</th><th class="table-num">Weight</th></tr>
            </thead>
            <tbody>
              ${w.exercises
                .map((ex) => `
                  <tr>
                    <td><strong>${esc(ex.name)}</strong></td>
                    <td>${esc(ex.equipment)}</td>
                    <td class="table-num">${ex.sets}</td>
                    <td class="table-num">${ex.reps}</td>
                    <td class="table-num">${ex.weight !== null && ex.weight !== '' ? `${ex.weight} ${ex.unit}` : 'Bodyweight'}</td>
                  </tr>
                `)
                .join('')}
            </tbody>
          </table>
        </div>
        ${w.notes ? `<div class="stat-box"><div class="stat-label">Notes</div><div style="font-size:0.86rem;margin-top:4px;">${esc(w.notes)}</div></div>` : ''}
      `,
      footerButtons: [
        { label: 'Close', className: 'btn-secondary', onClick: closeModal },
        {
          label: 'Edit Session',
          className: 'btn-primary',
          onClick: () => {
            closeModal();
            editWorkoutSession(w.id);
          }
        }
      ]
    });
  }

  function editWorkoutSession(id) {
    const w = state.workouts.find((x) => x.id === id);
    if (!w) return;
    activateSubtab('workouts', 'workouts-log');
    document.getElementById('workout-edit-id').value = w.id;
    document.getElementById('workout-form-title').textContent = `Edit Session (${w.date})`;
    document.getElementById('workout-submit-btn').textContent = 'Update Workout';
    document.getElementById('workout-cancel-edit').classList.remove('hidden');
    document.getElementById('workout-date').value = w.date;
    document.getElementById('workout-title').value = w.title;
    document.getElementById('workout-notes').value = w.notes || '';
    const rowsEl = document.getElementById('workout-exercise-rows');
    rowsEl.innerHTML = '';
    w.exercises.forEach((ex) => addWorkoutExerciseRow(ex));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderWorkoutSchedule() {
    const grid = document.getElementById('workout-schedule-grid');
    grid.innerHTML = WEEKDAYS.map((wd) => {
      const plan = state.schedule[String(wd.id)] || { title: '', exercises: [] };
      const exercises = Array.isArray(plan.exercises) ? plan.exercises : [];
      const rest = exercises.length === 0;
      return '<div class="schedule-day-card"><div class="flex-between"><strong>' + wd.name + '</strong>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-sched-edit="' + wd.id + '">' + (rest ? 'Set workout' : 'Edit') + '</button></div>' +
        (rest ? '<span class="badge">Rest day</span>' : '<div class="list-item-title">' + esc(plan.title || 'Workout') + '</div><div class="schedule-exercise-list">' +
          exercises.map((ex) => '<div>' + esc(ex.name) + '<small>' + (Number(ex.defaultSets) || 3) + ' × ' + (Number(ex.defaultReps) || 10) + ' reps</small></div>').join('') + '</div>') +
        '</div>';
    }).join('');
    grid.querySelectorAll('[data-sched-edit]').forEach((btn) => btn.addEventListener('click', () => openScheduleEditorModal(btn.dataset.schedEdit)));
  }

  function buildScheduleEditor(weekdayId, dateISO = null) {
    const isDate = Boolean(dateISO);
    const key = isDate ? dateISO : String(weekdayId);
    const original = isDate ? getWorkoutPlanForDate(dateISO) : (state.schedule[key] || { title: '', exercises: [] });
    const isRest = original.type === 'rest' || (!original.exercises || original.exercises.length === 0);
    const list = (original.exercises || []).map((ex) => ({ ...ex, scheduleId: ex.scheduleId || generateId('planex') }));
    function rowsHtml() {
      if (!list.length) return '<div class="empty-state">No exercises added. Choose Rest day or add exercises below.</div>';
      return list.map((ex, i) => '<div class="schedule-edit-row"><div class="schedule-edit-main"><strong>' + esc(ex.name) +
        '</strong><small>' + esc(ex.equipment || 'Equipment not specified') + '</small></div>' +
        '<label>Sets<input type="number" min="1" max="20" step="1" required value="' + (Number(ex.defaultSets) || 3) + '" data-row-sets="' + i + '"></label>' +
        '<label>Reps<input type="number" min="1" max="100" step="1" required value="' + (Number(ex.defaultReps) || 10) + '" data-row-reps="' + i + '"></label>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-modal-dirty="true" data-row-remove="' + i + '" aria-label="Remove ' + esc(ex.name) + '">Remove</button></div>').join('');
    }
    openModal({
      title: isDate ? 'Change — ' + formatDisplayDate(dateISO) : 'Weekly plan — ' + getWeekdayName(key),
      bodyHtml: '<form id="schedule-editor-form" class="form-stack">' +
        '<div class="form-group"><label for="schedule-plan-type">Plan type</label><select id="schedule-plan-type"><option value="workout"' + (!isRest ? ' selected' : '') + '>Workout</option><option value="rest"' + (isRest ? ' selected' : '') + '>Rest day</option></select></div>' +
        '<div id="schedule-workout-fields">' +
        '<div class="form-group"><label for="sched-title-input">Workout name</label><input type="text" id="sched-title-input" value="' + esc(original.title || '') + '" placeholder="e.g. Upper body, Full body"></div>' +
        '<div class="form-row-3"><div class="form-group" style="grid-column:span 2"><label for="sched-ex-pick">Add exercise</label><select id="sched-ex-pick">' +
        state.exercises.map((e) => '<option value="' + esc(e.id) + '">' + esc(e.name) + ' (' + esc(e.equipment || 'Other') + ')</option>').join('') +
        '</select></div><div class="form-group"><label>&nbsp;</label><button type="button" class="btn btn-secondary btn-block" id="sched-add-ex-btn" data-modal-dirty="true">+ Add</button></div></div>' +
        '<div id="sched-ex-list" class="schedule-edit-list">' + rowsHtml() + '</div></div></form>',
      footerButtons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
        { label: isDate ? 'Save date override' : 'Save weekly plan', className: 'btn-primary', type: 'submit', form: 'schedule-editor-form' }
      ],
      onOpen: (body) => {
        const form = body.querySelector('#schedule-editor-form');
        const fields = body.querySelector('#schedule-workout-fields');
        const type = body.querySelector('#schedule-plan-type');
        const listEl = body.querySelector('#sched-ex-list');
        function bindRows() {
          listEl.querySelectorAll('[data-row-remove]').forEach((button) => button.addEventListener('click', () => {
            const idx = Number(button.dataset.rowRemove);
            list.splice(idx, 1);
            listEl.innerHTML = rowsHtml();
            bindRows();
          }));
        }
        const updateWorkoutFields = () => {
          const isRestDay = type.value === 'rest';
          fields.classList.toggle('hidden', isRestDay);
          fields.querySelectorAll('input').forEach((input) => { input.disabled = isRestDay; });
        };
        type.addEventListener('change', updateWorkoutFields);
        updateWorkoutFields();
        bindRows();
        body.querySelector('#sched-add-ex-btn').addEventListener('click', () => {
          const found = state.exercises.find((e) => e.id === body.querySelector('#sched-ex-pick').value);
          if (!found) return;
          list.push({ scheduleId: generateId('planex'), exerciseId: found.id, name: found.name, equipment: found.equipment, defaultSets: 3, defaultReps: 10 });
          listEl.innerHTML = rowsHtml();
          bindRows();
        });
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          if (type.value === 'workout' && list.length === 0) {
            showToast('Add at least one exercise or choose Rest day.', true);
            return;
          }
          fields.querySelectorAll('[data-row-sets]').forEach((input) => {
            const i = Number(input.dataset.rowSets);
            list[i].defaultSets = Number(input.value);
          });
          fields.querySelectorAll('[data-row-reps]').forEach((input) => {
            const i = Number(input.dataset.rowReps);
            list[i].defaultReps = Number(input.value);
          });
          const plan = type.value === 'rest'
            ? { type: 'rest', title: '', exercises: [] }
            : { type: 'custom', title: body.querySelector('#sched-title-input').value.trim(), exercises: list };
          if (isDate) state.workoutOverrides[dateISO] = plan;
          else state.schedule[key] = { title: plan.title, exercises: plan.exercises };
          saveState();
          closeModal(true);
          if (isDate) renderWorkoutDay(dateISO); else renderWorkoutSchedule();
          renderHome();
          showToast(isDate ? 'Date-specific plan saved.' : getWeekdayName(key) + ' plan saved.');
        });
      }
    });
  }

  function openScheduleEditorModal(weekdayId) { buildScheduleEditor(weekdayId); }
  function openDateWorkoutEditor(dateISO) { buildScheduleEditor(null, dateISO); }

  function renderWeekdayComparison() {
    const select = document.getElementById('compare-weekday-select');
    const results = document.getElementById('weekday-comparison-results');
    if (!select || !results) return;
    const weekday = Number(select.value);
    const today = getTodayISO();
    const dates = new Set([...Object.keys(state.workoutChecklists || {}), ...Object.keys(state.workoutOverrides || {})]);
    const start = shiftISODate(today, -365);
    let rows = [];
    for (let date = start; date <= today; date = shiftISODate(date, 1)) {
      if (getWeekdayFromISO(date) !== weekday) continue;
      const plan = getWorkoutPlanForDate(date);
      if (plan.type === 'rest' || !plan.exercises || !plan.exercises.length) continue;
      const log = state.workoutChecklists[date];
      if (!log || !log.touched) continue;
      const completed = new Set(log.completed || []);
      const done = plan.exercises.filter((ex) => completed.has(ex.scheduleId)).length;
      rows.push({ date, done, total: plan.exercises.length, percent: Math.round(done / plan.exercises.length * 100), status: log.status || (done === plan.exercises.length ? 'completed' : 'in_progress') });
    }
    if (!rows.length) {
      results.innerHTML = '<div class="empty-state">No recorded ' + esc(getWeekdayName(weekday)) + ' workout checklists yet. Complete or mark a scheduled day as missed to build your comparison.</div>';
      return;
    }
    const avg = Math.round(rows.reduce((sum, row) => sum + row.percent, 0) / rows.length);
    const completedDays = rows.filter((row) => row.status === 'completed' || row.percent === 100).length;
    const missedDays = rows.filter((row) => row.status === 'missed').length;
    results.innerHTML = '<div class="summary-strip"><div class="stat-box"><div class="stat-label">Recorded days</div><div class="metric-value">' + rows.length + '</div></div>' +
      '<div class="stat-box"><div class="stat-label">Average completion</div><div class="metric-value">' + avg + '%</div></div>' +
      '<div class="stat-box"><div class="stat-label">Completed days</div><div class="metric-value">' + completedDays + '</div></div>' +
      '<div class="stat-box"><div class="stat-label">Marked missed</div><div class="metric-value">' + missedDays + '</div></div></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Completed</th><th>Completion</th><th>Status</th></tr></thead><tbody>' +
      rows.sort((a,b) => b.date.localeCompare(a.date)).map((row) => '<tr><td>' + esc(formatDisplayDate(row.date)) + '</td><td>' + row.done + ' / ' + row.total + '</td><td>' + row.percent + '%</td><td>' +
        (row.status === 'missed' ? '<span class="badge badge-warning">Missed</span>' : row.percent === 100 ? '<span class="badge badge-positive">Completed</span>' : '<span class="badge">In progress</span>') +
        '</td></tr>').join('') + '</tbody></table></div>';
  }

  function openLegacyScheduleEditorModal(weekdayId) {
    const key = String(weekdayId);
    const plan = state.schedule[key] || { title: '', exercises: [] };
    const workingList = plan.exercises.map((e) => ({ ...e }));

    function buildRowsHtml() {
      if (workingList.length === 0) {
        return '<div class="empty-state">Add exercises to this weekday session.</div>';
      }
      return workingList
        .map(
          (ex, idx) => `
          <div class="list-item" style="flex-direction:row;align-items:center;justify-content:space-between;">
            <div>
              <strong>${esc(ex.name)}</strong>
              <div class="list-item-meta">${esc(ex.equipment)} &middot; ${ex.defaultSets || 3} sets &times; ${ex.defaultReps || 10} reps</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-sched-rm="${idx}">Remove</button>
          </div>
        `
        )
        .join('');
    }

    openModal({
      title: `Schedule — ${getWeekdayName(key)}`,
      bodyHtml: `
        <div class="form-stack">
          <div class="form-group">
            <label for="sched-title-input">Session Name</label>
            <input type="text" id="sched-title-input" value="${esc(plan.title)}" placeholder="e.g. Lower Body, Push, Full Body">
          </div>
          <div class="form-row-3">
            <div class="form-group" style="grid-column: span 2;">
              <label for="sched-ex-pick">Add Exercise from Library</label>
              <select id="sched-ex-pick">
                ${state.exercises.map((e) => `<option value="${esc(e.id)}">${esc(e.name)} (${esc(e.equipment)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>&nbsp;</label>
              <button type="button" class="btn btn-secondary btn-block" id="sched-add-ex-btn">+ Add</button>
            </div>
          </div>
          <div id="sched-ex-list" class="item-list">${buildRowsHtml()}</div>
        </div>
      `,
      footerButtons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
        {
          label: 'Save Schedule',
          className: 'btn-primary',
          onClick: () => {
            state.schedule[key] = {
              title: document.getElementById('sched-title-input').value.trim(),
              exercises: workingList
            };
            saveState();
            closeModal(true);
            renderWorkoutSchedule();
            showToast(`${getWeekdayName(key)} schedule saved.`);
          }
        }
      ],
      onOpen: (bodyEl) => {
        const listEl = bodyEl.querySelector('#sched-ex-list');
        function bindRemovers() {
          listEl.querySelectorAll('[data-sched-rm]').forEach((btn) => {
            btn.addEventListener('click', () => {
              workingList.splice(Number(btn.dataset.schedRm), 1);
              listEl.innerHTML = buildRowsHtml();
              bindRemovers();
            });
          });
        }
        bindRemovers();
        bodyEl.querySelector('#sched-add-ex-btn').addEventListener('click', () => {
          const exId = bodyEl.querySelector('#sched-ex-pick').value;
          const found = state.exercises.find((e) => e.id === exId);
          if (found) {
            workingList.push({ scheduleId: generateId('planex'), exerciseId: found.id, name: found.name, equipment: found.equipment, defaultSets: 3, defaultReps: 10 });
            listEl.innerHTML = buildRowsHtml();
            bindRemovers();
          }
        });
      }
    });
  }


  function renderExerciseLibrary() {
    const query=(document.getElementById('library-search').value||'').trim().toLowerCase();
    const view=uiState.libraryView||'all', muscle=uiState.libraryMuscle||'';
    const list=state.exercises.filter((ex)=>{if(query&&!String(ex.name||'').toLowerCase().includes(query))return false;if(view==='favorites'&&!ex.favorite)return false;if(muscle&&ex.muscleGroup!==muscle)return false;return true;});
    document.getElementById('library-search-clear').classList.toggle('hidden',!query);
    document.querySelectorAll('[data-library-view]').forEach((b)=>{const active=b.dataset.libraryView===view;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});
    const groups=document.getElementById('library-muscle-groups');
    groups.innerHTML='<button type="button" class="muscle-chip '+(!muscle?'active':'')+'" data-muscle="">All groups</button>'+MUSCLE_GROUPS.map((g)=>'<button type="button" class="muscle-chip '+(muscle===g?'active':'')+'" data-muscle="'+esc(g)+'">'+esc(g)+'</button>').join('');
    groups.querySelectorAll('[data-muscle]').forEach((b)=>b.addEventListener('click',()=>{uiState.libraryMuscle=b.dataset.muscle;renderExerciseLibrary();}));
    const container=document.getElementById('exercise-library-list');if(!list.length){container.innerHTML='';return;}
    container.innerHTML='<div class="exercise-library-grid">'+list.map((ex)=>{const photo=ex.demoPhoto?'<img src="'+ex.demoPhoto+'" alt="'+esc(ex.name)+' demonstration" loading="lazy">':'<div class="exercise-photo-placeholder"><span>GYMLOG</span><small>Exercise photo</small></div>';return '<article class="exercise-library-item"><button type="button" class="exercise-card-main" data-ex-open="'+esc(ex.id)+'"><div class="exercise-card-photo">'+photo+'</div><div class="exercise-card-copy"><strong>'+esc(ex.name)+'</strong><span>'+esc(ex.muscleGroup||'Uncategorised')+'</span><small>'+esc(ex.equipment||'Equipment not specified')+'</small></div></button><button type="button" class="exercise-favorite-btn '+(ex.favorite?'is-favorite':'')+'" data-ex-fav="'+esc(ex.id)+'" aria-label="'+(ex.favorite?'Remove from':'Add to')+' favourites" aria-pressed="'+String(Boolean(ex.favorite))+'">★</button></article>';}).join('')+'</div>';
    container.querySelectorAll('[data-ex-open]').forEach((b)=>b.addEventListener('click',()=>{const ex=state.exercises.find((x)=>x.id===b.dataset.exOpen);if(ex)openExerciseDetail(ex);}));
    container.querySelectorAll('[data-ex-fav]').forEach((b)=>b.addEventListener('click',()=>{const ex=state.exercises.find((x)=>x.id===b.dataset.exFav);if(!ex)return;ex.favorite=!ex.favorite;saveState();renderExerciseLibrary();}));
  }
  function openExerciseDetail(ex) {
    const photo=ex.demoPhoto?'<img class="exercise-detail-photo" src="'+ex.demoPhoto+'" alt="'+esc(ex.name)+' demonstration">':'<div class="exercise-detail-photo exercise-photo-placeholder"><span>GYMLOG</span><small>Exercise photo not available yet</small></div>';
    const steps=Array.isArray(ex.instructions)&&ex.instructions.length?ex.instructions:['Set up in a stable position and brace before starting.','Move through a comfortable range with controlled technique.','Return slowly and repeat without using momentum.'];
    const mistakes=Array.isArray(ex.commonMistakes)&&ex.commonMistakes.length?ex.commonMistakes:['Using momentum','Losing control of the movement','Using a load that is too heavy'];
    const safety=Array.isArray(ex.safetyTips)&&ex.safetyTips.length?ex.safetyTips:['Start with a manageable load','Use a pain-free range of motion','Stop if you feel sharp pain'];
    openModal({title:ex.name,bodyHtml:photo+'<div class="exercise-detail-meta"><span>'+esc(ex.equipment||'Equipment not specified')+'</span><span>'+esc(ex.muscleGroup||'Uncategorised')+'</span></div>'+(ex.description?'<p>'+esc(ex.description)+'</p>':'')+'<h3>How to perform</h3><ol class="exercise-guide-list">'+steps.map((x)=>'<li>'+esc(x)+'</li>').join('')+'</ol><h3>Common mistakes</h3><ul class="exercise-guide-list">'+mistakes.map((x)=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Safety tips</h3><ul class="exercise-guide-list">'+safety.map((x)=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+(ex.custom?'<div class="exercise-detail-actions"><button type="button" class="btn btn-secondary" id="exercise-edit-detail">Edit exercise</button><button type="button" class="btn btn-ghost" id="exercise-delete-detail">Delete</button></div>':''),
      footerButtons:[{label:ex.favorite?'★ Favourited':'☆ Add to favourites',className:'btn-secondary',onClick:()=>{ex.favorite=!ex.favorite;saveState();closeModal(true);renderExerciseLibrary();}},{label:'Add to schedule',className:'btn-primary',onClick:()=>{closeModal();openAddExerciseToSchedule(ex);}}],
      onOpen:(body)=>{const edit=body.querySelector('#exercise-edit-detail');if(edit)edit.addEventListener('click',()=>{closeModal();openCustomExerciseModal(ex);});const del=body.querySelector('#exercise-delete-detail');if(del)del.addEventListener('click',()=>{closeModal();deleteCustomExercise(ex);});}
    });
  }
  function openAddExerciseToSchedule(ex) {
    openModal({title:'Add to weekly schedule',bodyHtml:'<div class="form-stack"><div class="form-group"><label for="library-add-day">Weekday</label><select id="library-add-day">'+WEEKDAYS.map((d)=>'<option value="'+d.id+'">'+d.name+'</option>').join('')+'</select></div><div class="form-row-2"><div class="form-group"><label for="library-add-sets">Sets</label><input id="library-add-sets" type="number" min="1" max="20" value="3"></div><div class="form-group"><label for="library-add-reps">Reps</label><input id="library-add-reps" type="number" min="1" max="100" value="10"></div></div></div>',
      footerButtons:[{label:'Cancel',className:'btn-secondary',onClick:closeModal},{label:'Add exercise',className:'btn-primary',onClick:()=>{const day=document.getElementById('library-add-day').value,sets=Number(document.getElementById('library-add-sets').value),reps=Number(document.getElementById('library-add-reps').value);if(!Number.isInteger(sets)||sets<1||sets>20||!Number.isInteger(reps)||reps<1||reps>100){showToast('Enter valid sets and reps.',true);return;}const plan=state.schedule[day]||(state.schedule[day]={title:'',exercises:[]});plan.exercises.push({scheduleId:generateId('planex'),exerciseId:ex.id,name:ex.name,equipment:ex.equipment||'',defaultSets:sets,defaultReps:reps});saveState();closeModal(true);renderWorkoutSchedule();renderHome();showToast(ex.name+' added to '+getWeekdayName(day)+'.');}}]});
  }
  function deleteCustomExercise(ex) {
    if(!ex||!ex.custom)return;
    confirmAction({title:'Delete custom exercise',message:'Delete "'+esc(ex.name)+'" from the library and remove it from all weekly and date-specific schedules? Existing workout history is preserved.',confirmLabel:'Delete exercise',danger:true,onConfirm:()=>{state.exercises=state.exercises.filter((x)=>x.id!==ex.id);[state.schedule,state.workoutOverrides].forEach((obj)=>Object.values(obj||{}).forEach((p)=>{p.exercises=(p.exercises||[]).filter((x)=>x.exerciseId!==ex.id&&x.name!==ex.name);}));saveState();renderWorkouts();renderHome();showToast('Custom exercise deleted from the library and schedules.');}});
  }
  function openCustomExerciseModal(existing=null) {
    let pendingPhoto=existing?(existing.demoPhoto||''):'';
    openModal({title:existing?'Edit custom exercise':'Add custom exercise',bodyHtml:'<form class="form-stack" onsubmit="return false"><div class="form-group"><label for="ce-name">Exercise name *</label><input type="text" id="ce-name" value="'+esc(existing?existing.name:'')+'" placeholder="e.g. Bulgarian Split Squat" required></div><div class="form-group"><label for="ce-muscle">Muscle group *</label><select id="ce-muscle" required><option value="">Choose muscle group</option>'+MUSCLE_GROUPS.map((g)=>'<option value="'+esc(g)+'" '+(existing&&existing.muscleGroup===g?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></div><div class="form-group"><label for="ce-eq">Equipment (optional)</label><select id="ce-eq"><option value="">Not specified</option>'+EQUIPMENT_TYPES.map((t)=>'<option value="'+esc(t)+'" '+(existing&&existing.equipment===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></div><div class="form-group"><label for="ce-instructions">Instructions (optional, one step per line)</label><textarea id="ce-instructions" rows="4">'+esc((existing&&existing.instructions||[]).join('\n'))+'</textarea></div><div class="form-group"><label for="ce-photo">Demonstration photo (optional)</label><input type="file" id="ce-photo" accept="image/*"><div id="ce-photo-preview" class="custom-photo-preview">'+(pendingPhoto?'<img src="'+pendingPhoto+'" alt="Exercise photo preview">':'No photo selected')+'</div><button type="button" id="ce-photo-remove" class="btn btn-ghost btn-sm">Remove photo</button></div></form>',
      footerButtons:[{label:'Cancel',className:'btn-secondary',onClick:closeModal},{label:existing?'Save changes':'Add exercise',className:'btn-primary',onClick:()=>{const name=document.getElementById('ce-name').value.trim(),muscleGroup=document.getElementById('ce-muscle').value,equipment=document.getElementById('ce-eq').value;if(!name||!muscleGroup){showToast('Exercise name and muscle group are required.',true);return;}const instructions=document.getElementById('ce-instructions').value.split(/\r?\n/).map((x)=>x.trim()).filter(Boolean);if(existing){const oldName=existing.name;Object.assign(existing,{name,muscleGroup,equipment,instructions,demoPhoto:pendingPhoto});[state.schedule,state.workoutOverrides].forEach((obj)=>Object.values(obj||{}).forEach((p)=>(p.exercises||[]).forEach((x)=>{if(x.exerciseId===existing.id||(!x.exerciseId&&x.name===oldName)){x.exerciseId=existing.id;x.name=name;x.equipment=equipment;}})));}else state.exercises.push({id:generateId('ex'),name,muscleGroup,equipment,custom:true,favorite:false,instructions,demoPhoto:pendingPhoto,commonMistakes:[],safetyTips:[]});saveState();closeModal(true);renderWorkouts();renderHome();showToast(existing?'Exercise updated.':'Custom exercise added.');}}],onOpen:(body)=>{const preview=body.querySelector('#ce-photo-preview');body.querySelector('#ce-photo').addEventListener('change',(ev)=>{const file=ev.target.files&&ev.target.files[0];if(!file)return;if(!file.type.startsWith('image/')){showToast('Choose an image file.',true);return;}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,720/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);pendingPhoto=canvas.toDataURL('image/jpeg',0.72);preview.innerHTML='<img src="'+pendingPhoto+'" alt="Exercise photo preview">';};img.src=reader.result;};reader.readAsDataURL(file);});body.querySelector('#ce-photo-remove').setAttribute('data-modal-dirty','true');body.querySelector('#ce-photo-remove').addEventListener('click',()=>{pendingPhoto='';preview.textContent='No photo selected';});}
    });
  }

  // -------------------- SECTION 4: PROGRESS & ANALYTICS --------------------

  function getDateWindow(rangeStr) {
    const endISO = getTodayISO();
    if (rangeStr === 'all') {
      const allDates = [
        ...state.weights.map((w) => w.date),
        ...state.workouts.map((w) => w.date),
        ...Object.keys(state.healthLogs),
        ...Object.keys(state.workoutChecklists),
        ...(state.photos || []).map((p) => p.date)
      ].filter(Boolean).sort();
      if (allDates.length === 0) return [endISO];
      const start = allDates[0];
      const dates = [];
      let cur = start;
      let guard = 0;
      while (cur <= endISO && guard < 1500) {
        dates.push(cur);
        cur = shiftISODate(cur, 1);
        guard++;
      }
      return dates;
    }
    const days = Number(rangeStr) || 30;
    const dates = [];
    for (let i = days - 1; i >= 0; i--) {
      dates.push(shiftISODate(endISO, -i));
    }
    return dates;
  }

  function bucketSeries(dates, rawValues, granularity) {
    if (granularity === 'daily') {
      return {
        labels: dates.map((d) => formatShortDate(d)),
        values: rawValues
      };
    }
    const buckets = new Map();
    dates.forEach((d, idx) => {
      const dt = parseISODate(d);
      if (!dt) return;
      let key;
      let label;
      if (granularity === 'weekly') {
        const day = dt.getDay();
        const diff = (day === 0 ? -6 : 1 - day);
        const monday = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + diff);
        key = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
        label = `Wk ${formatShortDate(key)}`;
      } else {
        key = d.slice(0, 7);
        label = dt.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
      }
      if (!buckets.has(key)) buckets.set(key, { label, vals: [] });
      const v = rawValues[idx];
      if (v !== null && v !== undefined && Number.isFinite(Number(v))) {
        buckets.get(key).vals.push(Number(v));
      }
    });

    const labels = [];
    const values = [];
    buckets.forEach((b) => {
      labels.push(b.label);
      // Average ONLY over logged entries; missing periods stay null (never fabricated as 0)
      values.push(b.vals.length > 0 ? roundNum(b.vals.reduce((a, c) => a + c, 0) / b.vals.length, 1) : null);
    });
    return { labels, values };
  }

  function calcPeriodStat(values, unit = '') {
    const valid = values.filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
    if (valid.length === 0) return 'No data';
    const avg = roundNum(valid.reduce((a, b) => a + b, 0) / valid.length, 1);
    const latest = roundNum(valid[valid.length - 1], 1);
    return `Latest: ${latest}${unit} · Avg: ${avg}${unit} (${valid.length} logged)`;
  }

  function getProgressDates() {
    if (uiState.progressRange === 'custom') {
      const start = uiState.progressStartDate || getTodayISO();
      const end = uiState.progressEndDate || getTodayISO();
      if (start > end) return [];
      const dates = [];
      let cursor = start, guard = 0;
      while (cursor <= end && guard < 2000) { dates.push(cursor); cursor = shiftISODate(cursor, 1); guard++; }
      return dates;
    }
    return getDateWindow(uiState.progressRange);
  }

  function getRecordedWorkoutRows(dates) {
    const dateSet = new Set(dates);
    return Object.keys(state.workoutChecklists || {}).filter((date) => dateSet.has(date)).sort().map((date) => {
      const plan = getWorkoutPlanForDate(date);
      const daily = state.workoutChecklists[date] || {};
      if (plan.type === 'rest' || !Array.isArray(plan.exercises) || !plan.exercises.length) return null;
      const done = new Set(Array.isArray(daily.completed) ? daily.completed : []);
      const total = plan.exercises.length;
      const completed = plan.exercises.filter((ex) => done.has(ex.scheduleId)).length;
      const recorded = daily.touched === true || daily.status === 'missed' || daily.status === 'completed';
      if (!recorded) return null;
      return { date, completed, total, percent: Math.round(completed / total * 100), status: daily.status || (completed === total ? 'completed' : 'in_progress') };
    }).filter(Boolean);
  }

  function renderProgress() {
    const range = document.getElementById('progress-range');
    if (range) range.value = uiState.progressRange;
    document.getElementById('progress-custom-range').classList.toggle('hidden', uiState.progressRange !== 'custom');
    document.getElementById('progress-start-date').value = uiState.progressStartDate;
    document.getElementById('progress-end-date').value = uiState.progressEndDate;
    renderProgressOverview();
    renderProgressWorkout();
    renderProgressHealth();
    renderPhotoJournalTab();
    if (uiState.healthDetail) renderHealthDetail(uiState.healthDetail);
  }

  function renderProgressOverview() {
    const dates = getProgressDates();
    const rows = getRecordedWorkoutRows(dates);
    const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.percent, 0) / rows.length) : null;
    const healthDays = dates.filter((date) => {
      const l = state.healthLogs[date];
      return l && ['water','sleep','steps'].some((key) => l[key] !== null && l[key] !== undefined);
    }).length;
    const weights = state.weights.filter((w) => dates.includes(w.date)).sort((a,b) => a.date.localeCompare(b.date));
    const weightChange = weights.length > 1 ? roundNum(convertWeight(weights[weights.length-1].weight,weights[weights.length-1].unit,state.profile.weightUnit)-convertWeight(weights[0].weight,weights[0].unit,state.profile.weightUnit),1) : null;
    document.getElementById('progress-overview-stats').innerHTML =
      '<div class="stat-box"><div class="stat-label">Workout completion</div><div class="metric-value">' + (average === null ? '—' : average + '%') + '</div></div>' +
      '<div class="stat-box"><div class="stat-label">Recorded workout days</div><div class="metric-value">' + rows.length + '</div></div>' +
      '<div class="stat-box"><div class="stat-label">Health log days</div><div class="metric-value">' + healthDays + '</div></div>' +
      '<div class="stat-box"><div class="stat-label">Weight change</div><div class="metric-value">' + (weightChange === null ? '—' : (weightChange > 0 ? '+' : '') + weightChange + '<span class="metric-unit">' + esc(state.profile.weightUnit) + '</span>') + '</div></div>';
    renderSVGChart(document.getElementById('progress-overview-workout-chart'), {
      labels: rows.map((r) => formatShortDate(r.date)),
      dates: rows.map((r) => r.date),
      series: [{ name: 'Workout completion', color: 'var(--accent)', values: rows.map((r) => r.percent), unit: '%' }],
      type: 'line', yMinZero: true, emptyMessage: 'No recorded workout checklists in this period.'
    });
    const metrics = [
      {key:'water',label:'Water',unit:state.profile.waterUnit==='L'?'L':'ml',format:(v)=>formatWater(v,state.profile.waterUnit)},
      {key:'sleep',label:'Sleep',unit:'hrs',format:(v)=>roundNum(v,1)+' hrs'},
      {key:'steps',label:'Steps',unit:'',format:(v)=>Number(v).toLocaleString()}
    ];
    document.getElementById('progress-overview-health').innerHTML = metrics.map((m) => {
      const vals = dates.map((d)=>{const l=state.healthLogs[d];return l&&l[m.key]!==null&&l[m.key]!==undefined?Number(l[m.key]):null;}).filter(v=>v!==null);
      const avg = vals.length ? roundNum(vals.reduce((a,b)=>a+b,0)/vals.length,1) : null;
      return '<div class="progress-overview-row"><span>'+m.label+'</span><strong>'+(avg===null?'No records':m.format(avg))+'</strong></div>';
    }).join('') || '<div class="empty-state">No health records in this period.</div>';
  }

  function renderProgressWorkout() {
    const dates = getProgressDates();
    const rows = getRecordedWorkoutRows(dates);
    const average = rows.length ? Math.round(rows.reduce((sum,row)=>sum+row.percent,0)/rows.length) : null;
    const completed = rows.filter((r)=>r.percent===100).length;
    const missed = rows.filter((r)=>r.status==='missed').length;
    document.getElementById('progress-workout-stats').innerHTML =
      '<div class="stat-box"><div class="stat-label">Average completion</div><div class="metric-value">'+(average===null?'—':average+'%')+'</div></div>' +
      '<div class="stat-box"><div class="stat-label">Recorded days</div><div class="metric-value">'+rows.length+'</div></div>' +
      '<div class="stat-box"><div class="stat-label">Fully completed</div><div class="metric-value">'+completed+'</div></div>' +
      '<div class="stat-box"><div class="stat-label">Marked missed</div><div class="metric-value">'+missed+'</div></div>';
    renderSVGChart(document.getElementById('progress-workout-chart'), {
      labels: rows.map((r)=>formatShortDate(r.date)),
      dates: rows.map((r)=>r.date),
      series: [{name:'Completion',color:'var(--accent)',values:rows.map((r)=>r.percent),unit:'%'}],
      type:'line',yMinZero:true,emptyMessage:'No recorded workout checklists in this period.'
    });
    const history=document.getElementById('progress-workout-history');
    history.innerHTML=rows.length?'<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Completed</th><th>Completion</th><th>Status</th></tr></thead><tbody>'+rows.slice().reverse().map((r)=>'<tr><td>'+esc(formatDisplayDate(r.date))+'</td><td>'+r.completed+' / '+r.total+'</td><td>'+r.percent+'%</td><td>'+(r.status==='missed'?'Missed':r.percent===100?'Completed':'In progress')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty-state">No workout checklist history recorded yet.</div>';
  }

  function progressMetricConfig(key) {
    const configs = {
      sleep:{label:'Sleep',unit:'hrs',target:Number(state.targets.sleep)>0?Number(state.targets.sleep):7,color:'var(--series-4)',format:(v)=>roundNum(v,1)+' hrs'},
      water:{label:'Water',unit:state.profile.waterUnit==='L'?'L':'ml',target:Number(state.targets.water)>0?Number(state.targets.water):2500,color:'var(--series-2)',format:(v)=>formatWater(v,state.profile.waterUnit),chartValue:(v)=>state.profile.waterUnit==='L'?v/1000:v,chartTarget:state.profile.waterUnit==='L'?((Number(state.targets.water)>0?Number(state.targets.water):2500)/1000):(Number(state.targets.water)>0?Number(state.targets.water):2500)},
      steps:{label:'Steps',unit:'steps',target:Number(state.targets.steps)>0?Number(state.targets.steps):7000,color:'var(--accent)',format:(v)=>Number(v).toLocaleString()},
      weight:{label:'Body Weight',unit:state.profile.weightUnit,target:null,color:'var(--series-3)',format:(v)=>roundNum(v,1)+' '+state.profile.weightUnit}
    };
    return configs[key];
  }

  function getProgressMetricRecords(key, dates) {
    if (key==='weight') {
      const dateSet=new Set(dates);
      const latestByDate={};
      state.weights.filter(w=>dateSet.has(w.date)).forEach(w=>{latestByDate[w.date]={date:w.date,id:w.id,value:roundNum(convertWeight(w.weight,w.unit,state.profile.weightUnit),1)};});
      return Object.keys(latestByDate).sort().map(date=>latestByDate[date]);
    }
    return dates.map(date=>({date,value:state.healthLogs[date]?state.healthLogs[date][key]:null})).filter(row=>row.value!==null&&row.value!==undefined&&Number.isFinite(Number(row.value))).map(row=>({...row,value:Number(row.value)}));
  }

  function renderProgressHealth() {
    const dates=getProgressDates();
    ['sleep','water','steps','weight'].forEach((key)=>{
      const config=progressMetricConfig(key),records=getProgressMetricRecords(key,dates);
      const values=records.map(r=>r.value);
      const avg=values.length?roundNum(values.reduce((a,b)=>a+b,0)/values.length,1):null;
      const stat=document.getElementById('health-'+key+'-stat');
      stat.textContent=avg===null?'No records':('Average: '+config.format(avg)+' · '+values.length+' logged');
      const recordMap=new Map(records.map((record)=>[record.date,record.value]));
      const chartValues=dates.map((date)=>{const value=recordMap.has(date)?recordMap.get(date):null;return value===null?null:(key==='water'&&state.profile.waterUnit==='L'?value/1000:value);});
      const target=key==='water'?config.chartTarget:config.target;
      renderSVGChart(document.getElementById('health-'+key+'-chart'),{
        labels:dates.map(formatShortDate),
        dates,
        series:[{name:config.label,color:config.color,values:chartValues,unit:config.unit}],
        type:key==='steps'||key==='water'?'bar':'line',targetValue:target,yMinZero:key!=='weight',
        emptyMessage:'No '+config.label.toLowerCase()+' records in this period.'
      });
    });
    renderBmiCard();
  }

  function renderHealthDetail(key) {
    const config=progressMetricConfig(key);
    if(!config)return;
    uiState.healthDetail=key;
    document.getElementById('progress-health-grid').classList.add('hidden');
    const detail=document.getElementById('progress-health-detail');
    detail.classList.remove('hidden');
    document.getElementById('health-detail-heading').textContent=config.label+' History';
    document.getElementById('health-detail-subtitle').textContent='Detailed trend and recorded entries for the selected date range';
    const detailDates=getProgressDates();
    const records=getProgressMetricRecords(key,detailDates);
    const recordMap=new Map(records.map((record)=>[record.date,record.value]));
    const chartValues=detailDates.map((date)=>{const value=recordMap.has(date)?recordMap.get(date):null;return value===null?null:(key==='water'&&state.profile.waterUnit==='L'?value/1000:value);});
    renderSVGChart(document.getElementById('health-detail-chart'),{
      labels:detailDates.map(formatShortDate),
      dates:detailDates,
      series:[{name:config.label,color:config.color,values:chartValues,unit:config.unit}],
      type:key==='steps'||key==='water'?'bar':'line',
      targetValue:key==='water'?config.chartTarget:config.target,yMinZero:key!=='weight',
      emptyMessage:'No '+config.label.toLowerCase()+' records in this period.'
    });
    const history=document.getElementById('health-detail-history');
    if(!records.length){history.innerHTML='<div class="empty-state">No history for this metric in this period.</div>';return;}
    history.innerHTML='<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th class="table-num">Value</th><th></th></tr></thead><tbody>'+records.slice().reverse().map((r)=>'<tr><td>'+esc(formatDisplayDate(r.date))+'</td><td class="table-num">'+esc(config.format(r.value))+'</td><td class="table-num"><button type="button" class="btn btn-ghost btn-sm" data-health-edit="'+esc(key==='weight'?r.id:r.date)+'">Edit</button><button type="button" class="btn btn-ghost btn-sm" data-health-delete="'+esc(key==='weight'?r.id:r.date)+'">Delete</button></td></tr>').join('')+'</tbody></table></div>';
    history.querySelectorAll('[data-health-edit]').forEach((btn)=>btn.addEventListener('click',()=>{
      const recordKey=btn.dataset.healthEdit;
      if(key==='weight'){const entry=state.weights.find(w=>w.id===recordKey);if(entry)openQuickWeightModal(entry);}
      else openQuickHealthModal(key,recordKey);
    }));
    history.querySelectorAll('[data-health-delete]').forEach((btn)=>btn.addEventListener('click',()=>{
      const recordKey=btn.dataset.healthDelete;
      const entry=key==='weight'?state.weights.find(w=>w.id===recordKey):null;
      const date=key==='weight'?(entry&&entry.date):recordKey;
      if(!date)return;
      confirmAction({
        title:'Delete '+config.label+' record',
        message:'Delete this '+config.label.toLowerCase()+' entry from '+esc(formatDisplayDate(date))+'? This cannot be undone.',
        confirmLabel:'Delete',danger:true,
        onConfirm:()=>{
          if(key==='weight')state.weights=state.weights.filter(w=>w.id!==recordKey);
          else if(state.healthLogs[date]){
            state.healthLogs[date][key]=null;
            if(['water','sleep','steps'].every(k=>state.healthLogs[date][k]===null||state.healthLogs[date][k]===undefined))delete state.healthLogs[date];
          }
          saveState();renderProgress();showToast(config.label+' record deleted.');
        }
      });
    }));
  }

  function renderExerciseStrengthChart(dates) {
    const sel = document.getElementById('chart-exercise-select');
    const loggedExercises = Array.from(
      new Set(state.workouts.flatMap((w) => w.exercises.map((e) => e.name)))
    ).sort();

    if (loggedExercises.length === 0) {
      sel.innerHTML = '<option value="">No exercises logged</option>';
      renderSVGChart(document.getElementById('chart-exercise-strength'), {
        labels: [],
        series: [],
        emptyMessage: 'Log workouts to view exercise-specific strength progression.'
      });
      return;
    }

    if (!loggedExercises.includes(uiState.selectedStrengthExercise)) {
      uiState.selectedStrengthExercise = loggedExercises[0];
    }
    sel.innerHTML = loggedExercises
      .map((n) => `<option value="${esc(n)}" ${n === uiState.selectedStrengthExercise ? 'selected' : ''}>${esc(n)}</option>`)
      .join('');

    const exName = uiState.selectedStrengthExercise;
    const prefUnit = state.profile.weightUnit;
    const minDate = dates[0];
    const maxDate = dates[dates.length - 1];

    const records = [];
    state.workouts
      .filter((w) => w.date >= minDate && w.date <= maxDate)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
      .forEach((w) => {
        w.exercises
          .filter((e) => e.name === exName)
          .forEach((e) => {
            const isBW = e.equipment === 'Bodyweight' && (e.weight === null || e.weight === '');
            const val = isBW ? Number(e.reps) : roundNum(convertWeight(e.weight, e.unit, prefUnit), 1);
            records.push({
              date: formatShortDate(w.date),
              val,
              unit: isBW ? 'reps' : prefUnit,
              meta: `${e.sets} sets × ${e.reps} reps (${e.equipment})`
            });
          });
      });

    renderSVGChart(document.getElementById('chart-exercise-strength'), {
      labels: records.map((r) => r.date),
      series: [
        {
          name: exName,
          color: 'var(--accent)',
          values: records.map((r) => r.val),
          unit: records[0] ? records[0].unit : prefUnit,
          meta: records.map((r) => r.meta)
        }
      ],
      type: 'line',
      emptyMessage: `No ${exName} entries in the selected date range.`
    });
  }

  function renderWeightHistoryTab() {
    const prefUnit = state.profile.weightUnit;
    const sorted = [...state.weights].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const summaryEl = document.getElementById('weight-history-summary');
    const tableEl = document.getElementById('weight-history-table');

    if (sorted.length === 0) {
      summaryEl.innerHTML = '';
      tableEl.innerHTML = '<div class="empty-state">No body weight entries recorded yet.</div>';
      return;
    }

    const latest = sorted[0];
    const oldest = sorted[sorted.length - 1];
    const latestW = roundNum(convertWeight(latest.weight, latest.unit, prefUnit), 1);
    const oldestW = roundNum(convertWeight(oldest.weight, oldest.unit, prefUnit), 1);
    const diff = roundNum(latestW - oldestW, 1);
    const latestBMI = calculateBMI(toKg(latest.weight, latest.unit), latest.heightCm || state.profile.heightCm);

    summaryEl.innerHTML = `
      <div class="stat-box"><div class="stat-label">Latest Weight</div><div class="metric-value">${latestW}<span class="metric-unit">${prefUnit}</span></div></div>
      <div class="stat-box"><div class="stat-label">Current BMI</div><div class="metric-value">${latestBMI !== null ? latestBMI : '—'}</div></div>
      <div class="stat-box"><div class="stat-label">Net Change</div><div class="metric-value">${diff > 0 ? '+' : ''}${diff}<span class="metric-unit">${prefUnit}</span></div></div>
      <div class="stat-box"><div class="stat-label">Total Entries</div><div class="metric-value">${sorted.length}</div></div>
    `;

    tableEl.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th class="table-num">Recorded</th>
              <th class="table-num">Weight (${prefUnit})</th>
              <th class="table-num">Height (cm)</th>
              <th class="table-num">BMI</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${sorted
              .map((w) => {
                const wPref = roundNum(convertWeight(w.weight, w.unit, prefUnit), 1);
                const h = w.heightCm || state.profile.heightCm;
                const bmi = calculateBMI(toKg(w.weight, w.unit), h);
                return `
                  <tr>
                    <td class="num">${esc(w.date)}</td>
                    <td class="table-num">${w.weight} ${w.unit}</td>
                    <td class="table-num"><strong>${wPref} ${prefUnit}</strong></td>
                    <td class="table-num">${h || '—'}</td>
                    <td class="table-num">${bmi !== null ? bmi : '—'}</td>
                    <td class="table-num">
                      <button type="button" class="btn btn-ghost btn-sm" data-wt-edit="${esc(w.id)}">Edit</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-wt-del="${esc(w.id)}">Delete</button>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    tableEl.querySelectorAll('[data-wt-edit]').forEach((b) => {
      b.addEventListener('click', () => {
        const entry = state.weights.find((x) => x.id === b.dataset.wtEdit);
        if (entry) openQuickWeightModal(entry);
      });
    });
    tableEl.querySelectorAll('[data-wt-del]').forEach((b) => {
      b.addEventListener('click', () => {
        state.weights = state.weights.filter((x) => x.id !== b.dataset.wtDel);
        saveState();
        renderProgress();
        showToast('Weight entry deleted.');
      });
    });
  }

  function renderHealthHistoryTab() {
    const dates = Object.keys(state.healthLogs).sort((a, b) => (a < b ? 1 : -1));
    const tableEl = document.getElementById('health-history-table');
    const waterUnit = state.profile.waterUnit;

    if (dates.length === 0) {
      tableEl.innerHTML = '<div class="empty-state">No water, sleep, or step records logged yet.</div>';
      return;
    }

    tableEl.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th class="table-num">Water</th>
              <th class="table-num">Sleep</th>
              <th class="table-num">Steps</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${dates
              .map((d) => {
                const l = state.healthLogs[d];
                return `
                  <tr>
                    <td class="num">${esc(d)}</td>
                    <td class="table-num">${l.water !== null && l.water !== undefined ? formatWater(l.water, waterUnit) : '—'}</td>
                    <td class="table-num">${l.sleep !== null && l.sleep !== undefined ? `${roundNum(l.sleep, 1)} hrs` : '—'}</td>
                    <td class="table-num">${l.steps !== null && l.steps !== undefined ? Number(l.steps).toLocaleString() : '—'}</td>
                    <td class="table-num">
                      <button type="button" class="btn btn-ghost btn-sm" data-hl-edit="${esc(d)}">Edit</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-hl-del="${esc(d)}">Delete</button>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    tableEl.querySelectorAll('[data-hl-edit]').forEach((b) => {
      b.addEventListener('click', () => openQuickHealthModal('water', b.dataset.hlEdit));
    });
    tableEl.querySelectorAll('[data-hl-del]').forEach((b) => {
      b.addEventListener('click', () => {
        delete state.healthLogs[b.dataset.hlDel];
        saveState();
        renderProgress();
        showToast('Daily health record deleted.');
      });
    });
  }

  // -------------------- Progress Photo Journal --------------------

  function renderStorageBanner(el) {
    if (!el) return;
    const stats = getStorageStats();
    let cls = 'storage-banner';
    let note = 'Local browser storage is healthy.';
    if (stats.pct >= 88) {
      cls += ' crit';
      note = 'Storage is nearly full. Export a JSON backup and delete older progress photos to avoid losing new entries.';
    } else if (stats.pct >= 70) {
      cls += ' warn';
      note = 'Photo storage is approaching browser capacity. Consider exporting a backup soon.';
    }
    el.className = cls;
    el.innerHTML = `
      <div class="flex-between">
        <strong>Local Storage Usage</strong>
        <span class="num">${stats.totalKB} KB / ${stats.budgetMB} MB (${stats.pct}%) · Photos: ${stats.photoKB} KB</span>
      </div>
      <div class="progress-track"><div class="progress-fill ${stats.pct >= 70 ? 'over' : ''}" style="width:${stats.pct}%"></div></div>
      <div class="metric-sub">${note}</div>
    `;
  }

  function openPhotoComparisonFullscreen(photoA, photoB) {
    const existing=document.getElementById('photo-compare-fullscreen');
    if(existing)existing.remove();
    const overlay=document.createElement('div');
    overlay.id='photo-compare-fullscreen';
    overlay.className='photo-compare-fullscreen';
    const renderImage=(photo,label)=>photo?`<figure class="photo-compare-full-item">
      <figcaption><strong>${label}</strong><span>${esc(formatDisplayDate(photo.date))}</span>${photo.note?`<small>${esc(photo.note)}</small>`:''}</figcaption>
      <img src="${photo.dataUrl}" alt="${label} progress photo from ${esc(photo.date)}">
    </figure>`:'';
    overlay.innerHTML=`<header class="photo-compare-full-header"><div><strong>Photo comparison</strong><span>Full-page view</span></div><button type="button" class="btn btn-secondary btn-sm" data-photo-compare-close>Close</button></header>
      <main class="photo-compare-full-content">${renderImage(photoA,'Earlier / Photo A')}${renderImage(photoB,'Later / Photo B')}</main>`;
    document.body.appendChild(overlay);
    document.body.classList.add('photo-compare-open');
    const close=()=>{
      overlay.remove();
      document.body.classList.remove('photo-compare-open');
      document.removeEventListener('keydown',onKeyDown);
    };
    const onKeyDown=(event)=>{if(event.key==='Escape')close();};
    overlay.querySelector('[data-photo-compare-close]').addEventListener('click',close);
    overlay.addEventListener('click',(event)=>{if(event.target===overlay)close();});
    document.addEventListener('keydown',onKeyDown);
  }

  function renderPhotoJournalTab() {
    renderStorageBanner(document.getElementById('photo-storage-banner'));

    const sorted = [...state.photos].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const selA = document.getElementById('photo-compare-a');
    const selB = document.getElementById('photo-compare-b');
    const compareView = document.getElementById('photo-compare-view');
    const galleryEl = document.getElementById('photo-gallery-grid');

    if (sorted.length === 0) {
      selA.innerHTML = '<option value="">No photos</option>';
      selB.innerHTML = '<option value="">No photos</option>';
      compareView.innerHTML = '<div class="empty-state" style="grid-column:span 2;">Add at least two progress photos to compare them side by side.</div>';
      galleryEl.innerHTML = '<div class="empty-state" style="grid-column:1 / -1;">No progress photos stored yet. All photos stay strictly on your device.</div>';
      return;
    }

    const opts = sorted.map((p) => `<option value="${esc(p.id)}">${esc(p.date)}${p.note ? ` — ${esc(p.note.slice(0, 28))}` : ''}</option>`).join('');
    selA.innerHTML = opts;
    selB.innerHTML = opts;

    if (sorted.some((p) => p.id === uiState.photoCompareA)) {
      selA.value = uiState.photoCompareA;
    } else {
      selA.value = sorted[sorted.length - 1].id;
      uiState.photoCompareA = selA.value;
    }
    if (sorted.some((p) => p.id === uiState.photoCompareB)) {
      selB.value = uiState.photoCompareB;
    } else {
      selB.value = sorted[0].id;
      uiState.photoCompareB = selB.value;
    }

    const photoA = sorted.find((p) => p.id === selA.value);
    const photoB = sorted.find((p) => p.id === selB.value);

    const renderSlot = (p, label) => {
      if (!p) return `<div class="empty-state">${label}</div>`;
      return `
        <div class="photo-compare-slot">
          <img src="${p.dataUrl}" alt="Progress photo on ${esc(p.date)}">
          <div class="photo-meta">
            <strong>${esc(p.date)}</strong>
            ${p.note ? `<div class="metric-sub">${esc(p.note)}</div>` : ''}
          </div>
        </div>
      `;
    };
    compareView.innerHTML = `${renderSlot(photoA, 'Photo A')}${renderSlot(photoB, 'Photo B')}${photoA&&photoB?'<div class="photo-compare-actions"><button type="button" class="btn btn-secondary btn-sm" id="photo-compare-fullscreen-btn">Open full-page comparison</button></div>':''}`;
    const fullViewButton=document.getElementById('photo-compare-fullscreen-btn');
    if(fullViewButton)fullViewButton.addEventListener('click',()=>openPhotoComparisonFullscreen(photoA,photoB));

    const photoGroups = new Map();
    sorted.forEach((photo) => {
      const monthKey = photo.date.slice(0,7);
      if (!photoGroups.has(monthKey)) photoGroups.set(monthKey, []);
      photoGroups.get(monthKey).push(photo);
    });
    galleryEl.innerHTML = Array.from(photoGroups.entries()).map(([month, photos]) => {
      const monthLabel = parseISODate(month + '-01').toLocaleDateString(undefined,{month:'long',year:'numeric'});
      return '<section class="photo-month-group"><h3>'+esc(monthLabel)+'</h3><div class="photo-gallery-grid">'+photos.map((p) => `
        <div class="photo-card">
          <img src="${p.dataUrl}" alt="Progress photo on ${esc(p.date)}" data-photo-view="${esc(p.id)}">
          <div class="photo-card-footer">
            <strong class="num" style="font-size:0.82rem;">${esc(formatDisplayDate(p.date))}</strong>
            ${p.note ? `<div class="metric-sub">${esc(p.note)}</div>` : ''}
            <button type="button" class="btn btn-ghost btn-sm" data-photo-del="${esc(p.id)}">Delete</button>
          </div>
        </div>`).join('')+'</div></section>';
    }).join('');
    galleryEl.querySelectorAll('[data-photo-view]').forEach((img) => {
      img.addEventListener('click', () => {
        const p = state.photos.find((x) => x.id === img.dataset.photoView);
        if (!p) return;
        openModal({
          title: `Progress Photo — ${p.date}`,
          bodyHtml: `
            <img src="${p.dataUrl}" alt="Progress photo" style="width:100%;max-height:60vh;object-fit:contain;border-radius:var(--radius-sm);">
            ${p.note ? `<p style="margin:6px 0 0;font-size:0.88rem;">${esc(p.note)}</p>` : ''}
          `,
          footerButtons: [{ label: 'Close', className: 'btn-primary', onClick: closeModal }]
        });
      });
    });

    galleryEl.querySelectorAll('[data-photo-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = state.photos.find((x) => x.id === btn.dataset.photoDel);
        if (!p) return;
        confirmAction({
          title: 'Delete Progress Photo',
          message: `Permanently remove the photo from ${esc(p.date)}?`,
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: () => {
            state.photos = state.photos.filter((x) => x.id !== p.id);
            saveState();
            renderPhotoJournalTab();
            showToast('Photo deleted.');
          }
        });
      });
    });
  }

  function compressImageFile(file, maxDim = 800, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function openAddPhotoModal() {
    openModal({
      title: 'Add Progress Photo',
      bodyHtml: `
        <form class="form-stack">
          <div class="form-group">
            <label for="ph-file">Select Photograph</label>
            <input type="file" id="ph-file" accept="image/*" required>
          </div>
          <div class="form-group">
            <label for="ph-date">Date</label>
            <input type="date" id="ph-date" value="${getTodayISO()}" required>
          </div>
          <div class="form-group">
            <label for="ph-note">Notes (optional)</label>
            <input type="text" id="ph-note" placeholder="e.g. Morning check-in, Week 8">
          </div>
          <p class="card-note">Photos are compressed locally to save browser storage and are never uploaded externally.</p>
        </form>
      `,
      footerButtons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
        {
          label: 'Save Photo',
          className: 'btn-primary',
          onClick: async () => {
            const fileInput = document.getElementById('ph-file');
            const date = document.getElementById('ph-date').value;
            const note = document.getElementById('ph-note').value.trim();
            if (!fileInput.files || !fileInput.files[0]) {
              showToast('Please select an image file.', true);
              return;
            }
            if (!date) {
              showToast('Please select a date.', true);
              return;
            }
            try {
              const dataUrl = await compressImageFile(fileInput.files[0]);
              const entry = {
                id: generateId('ph'),
                date,
                note,
                dataUrl,
                sizeBytes: new Blob([dataUrl]).size
              };
              state.photos.push(entry);
              const res = saveState();
              if (!res.ok) {
                state.photos.pop();
                return;
              }
              closeModal(true);
              renderPhotoJournalTab();
              showToast('Progress photo saved locally.');
            } catch (err) {
              showToast(err.message || 'Could not process image.', true);
            }
          }
        }
      ]
    });
  }

  // -------------------- SECTION 5: PROFILE & DATA BACKUP --------------------

  let workingMicroTargets = [];

  function renderProfile() {
    document.getElementById('profile-name').value = state.profile.name || '';
    document.getElementById('profile-height').value = state.profile.heightCm !== null ? state.profile.heightCm : '';
    document.getElementById('profile-weight-unit').value = state.profile.weightUnit;
    document.getElementById('profile-theme').value = state.profile.theme;
    document.getElementById('profile-water-unit').value = state.profile.waterUnit;

    const t = state.targets;
    document.getElementById('target-water').value = Number(t.water) > 0 ? t.water : 2500;
    document.getElementById('target-sleep').value = Number(t.sleep) > 0 ? t.sleep : 7;
    document.getElementById('target-steps').value = Number(t.steps) > 0 ? t.steps : 7000;

    renderStorageBanner(document.getElementById('profile-storage-summary'));
  }

  function setBackupFeedback(msg, isError = false) {
    const el = document.getElementById('backup-feedback');
    if (!el) return;
    el.textContent = msg;
    el.className = `inline-feedback ${isError ? 'error' : 'success'}`;
  }

  function exportBackupJSON() {
    try {
      const payload = {
        app: 'GymLog',
        exportedAt: new Date().toISOString(),
        schemaVersion: SCHEMA_VERSION,
        data: state
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gymlog-backup-${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupFeedback(`Backup exported successfully (${a.download}).`, false);
      showToast('JSON backup exported.');
    } catch (err) {
      setBackupFeedback('Failed to export JSON backup.', true);
      showToast('Export failed.', true);
    }
  }

  function validateBackupPayload(parsed) {
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, error: 'File does not contain a valid JSON object.' };
    }
    const candidate = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (candidate.schemaVersion === undefined && !Array.isArray(candidate.workouts) && !candidate.profile) {
      return { valid: false, error: 'File is not a recognized GymLog backup.' };
    }
    if (candidate.workouts !== undefined && !Array.isArray(candidate.workouts)) {
      return { valid: false, error: 'Invalid workouts structure in backup file.' };
    }
    if (candidate.weights !== undefined && !Array.isArray(candidate.weights)) {
      return { valid: false, error: 'Invalid weights structure in backup file.' };
    }
    if (candidate.photos !== undefined && !Array.isArray(candidate.photos)) {
      return { valid: false, error: 'Invalid photos structure in backup file.' };
    }
    return { valid: true, data: migrateAndNormalizeData(candidate) };
  }

  function handleImportFileSelected(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setBackupFeedback('Could not read the selected file.', true);
      showToast('Import failed.', true);
    };
    reader.onload = () => {
      let parsed;
      try {
        parsed = JSON.parse(reader.result);
      } catch (err) {
        setBackupFeedback('Invalid JSON syntax in the selected file.', true);
        showToast('Invalid JSON file.', true);
        return;
      }

      const check = validateBackupPayload(parsed);
      if (!check.valid) {
        setBackupFeedback(`Import rejected: ${check.error}`, true);
        showToast(check.error, true);
        return;
      }

      const incoming = check.data;
      const curCounts = {
        workouts: state.workouts.length,
        weights: state.weights.length,
        photos: state.photos.length
      };
      const newCounts = {
        workouts: incoming.workouts.length,
        weights: incoming.weights.length,
        photos: incoming.photos.length
      };

      openModal({
        title: 'Confirm Backup Restore',
        bodyHtml: `
          <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
            Restoring this backup will replace your current local GymLog data. Review the summary before proceeding:
          </p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Record Type</th><th class="table-num">Current</th><th class="table-num">Backup</th></tr></thead>
              <tbody>
                <tr><td>Workouts</td><td class="table-num">${curCounts.workouts}</td><td class="table-num">${newCounts.workouts}</td></tr>
                <tr><td>Weight Entries</td><td class="table-num">${curCounts.weights}</td><td class="table-num">${newCounts.weights}</td></tr>
                <tr><td>Progress Photos</td><td class="table-num">${curCounts.photos}</td><td class="table-num">${newCounts.photos}</td></tr>
              </tbody>
            </table>
          </div>
        `,
        footerButtons: [
          { label: 'Cancel', className: 'btn-secondary', onClick: closeModal },
          {
            label: 'Replace & Restore',
            className: 'btn-primary',
            id: 'confirm-import-btn',
            onClick: () => {
              state = incoming;
              applyTheme(state.profile.theme, false);
              const res = saveState();
              closeModal(true);
              if (res.ok) {
                renderActiveSection();
                setBackupFeedback('Backup restored successfully.', false);
                showToast('Backup restored.');
              } else {
                setBackupFeedback('Restore failed: backup exceeds browser storage quota.', true);
              }
            }
          }
        ]
      });
    };
    reader.readAsText(file);
  }

  // -------------------- Event Wiring & Init --------------------

  function bindEvents() {
    // Primary Navigation
    document.querySelectorAll('.nav-btn, .bottom-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.section));
    });

    // Calendar month and day selection
    document.getElementById('calendar-prev-month').addEventListener('click', () => {
      const [y, m] = uiState.calendarMonth.split('-').map(Number);
      const d = new Date(y, m - 2, 1);
      uiState.calendarMonth = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      renderCalendar();
    });
    document.getElementById('calendar-next-month').addEventListener('click', () => {
      const [y, m] = uiState.calendarMonth.split('-').map(Number);
      const d = new Date(y, m, 1);
      uiState.calendarMonth = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      renderCalendar();
    });
    document.getElementById('calendar-today').addEventListener('click', () => {
      uiState.calendarDate = getTodayISO();
      uiState.calendarMonth = getTodayISO().slice(0, 7);
      renderCalendar();
    });

    // Sub-tabs
    document.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sectionEl = btn.closest('.page-section');
        if (!sectionEl) return;
        const sectionName = sectionEl.id.replace('section-', '');
        activateSubtab(sectionName, btn.dataset.subtab);
        renderActiveSection();
      });
    });

    // Cross-section link buttons
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.goto));
    });

    // Theme toggle
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      applyTheme(state.profile.theme === 'dark' ? 'light' : 'dark', true);
    });

    // Modal close
    document.getElementById('modal-close-btn').addEventListener('click', () => closeModal());
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Home date controls, trend detail and global quick actions
    document.getElementById('home-prev-day').addEventListener('click', () => {
      uiState.homeDate = shiftISODate(uiState.homeDate, -1);
      renderHome();
    });
    document.getElementById('home-next-day').addEventListener('click', () => {
      uiState.homeDate = shiftISODate(uiState.homeDate, 1);
      renderHome();
    });
    document.getElementById('home-today-btn').addEventListener('click', () => {
      uiState.homeDate = getTodayISO();
      renderHome();
    });
    document.getElementById('home-date-picker').addEventListener('change', (e) => {
      if (e.target.value) {
        uiState.homeDate = e.target.value;
        renderHome();
      }
    });

    document.getElementById('home-expand-trends').addEventListener('click', () => {
      uiState.homeTrendDetailOpen = true;
      document.getElementById('home-dashboard-view').classList.add('hidden');
      document.getElementById('home-trends-detail').classList.remove('hidden');
      renderHomeDetailedCharts();
    });
    document.getElementById('home-trends-back').addEventListener('click', () => {
      uiState.homeTrendDetailOpen = false;
      document.getElementById('home-trends-detail').classList.add('hidden');
      document.getElementById('home-dashboard-view').classList.remove('hidden');
    });

    document.querySelectorAll('[data-home-goto]').forEach((card) => {
      const open = () => navigateTo(card.dataset.homeGoto);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    const quickToggle = document.getElementById('quick-actions-toggle');
    const quickMenu = document.getElementById('quick-actions-menu');
    quickToggle.addEventListener('click', () => {
      const willOpen = quickMenu.classList.contains('hidden');
      quickMenu.classList.toggle('hidden', !willOpen);
      quickToggle.setAttribute('aria-expanded', String(willOpen));
    });
    document.querySelectorAll('[data-home-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.homeQuick;
        quickMenu.classList.add('hidden');
        quickToggle.setAttribute('aria-expanded', 'false');
        if (action === 'workout') navigateTo('workouts', 'workouts-today');
        else if (action === 'water') openQuickHealthModal('water', getTodayISO());
        else if (action === 'sleep') openQuickHealthModal('sleep', getTodayISO());
        else if (action === 'steps') openQuickHealthModal('steps', getTodayISO());
        else if (action === 'weight') openQuickWeightModal();
      });
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.quick-menu-wrap')) {
        quickMenu.classList.add('hidden');
        quickToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Workouts: daily checklist, recurring schedule and weekday consistency
    const workoutDate = document.getElementById('workout-selected-date');
    workoutDate.value = uiState.workoutDate || getTodayISO();
    workoutDate.addEventListener('change', () => { if (workoutDate.value) { uiState.workoutDate = workoutDate.value; renderWorkoutDay(workoutDate.value); } });
    document.getElementById('workout-date-prev').addEventListener('click', () => {
      workoutDate.value = shiftISODate(workoutDate.value, -1); uiState.workoutDate = workoutDate.value; renderWorkoutDay(workoutDate.value);
    });
    document.getElementById('workout-date-next').addEventListener('click', () => {
      workoutDate.value = shiftISODate(workoutDate.value, 1); uiState.workoutDate = workoutDate.value; renderWorkoutDay(workoutDate.value);
    });
    document.getElementById('compare-weekday-select').value = uiState.compareWeekday;
    document.getElementById('compare-weekday-select').addEventListener('change', (e) => { uiState.compareWeekday = e.target.value; renderWeekdayComparison(); });
    document.getElementById('btn-add-custom-exercise').addEventListener('click', () => openCustomExerciseModal());
    document.getElementById('library-search').addEventListener('input', renderExerciseLibrary);
    document.getElementById('library-search-clear').addEventListener('click', () => { document.getElementById('library-search').value=''; renderExerciseLibrary(); });
    document.querySelectorAll('[data-library-view]').forEach((b) => b.addEventListener('click', () => { uiState.libraryView=b.dataset.libraryView; renderExerciseLibrary(); }));

    // Progress events
    document.getElementById('progress-range').addEventListener('change', (e) => {
      uiState.progressRange=e.target.value;
      document.getElementById('progress-custom-range').classList.toggle('hidden',uiState.progressRange!=='custom');
      renderProgress();
    });
    document.getElementById('progress-start-date').addEventListener('change',(e)=>{uiState.progressStartDate=e.target.value||getTodayISO();renderProgress();});
    document.getElementById('progress-end-date').addEventListener('change',(e)=>{uiState.progressEndDate=e.target.value||getTodayISO();renderProgress();});
    document.getElementById('btn-add-weight-entry').addEventListener('click',()=>openQuickWeightModal());
    document.getElementById('btn-add-photo').addEventListener('click',openAddPhotoModal);
    document.getElementById('progress-health-grid').querySelectorAll('[data-health-add]').forEach((btn)=>btn.addEventListener('click',()=>openQuickHealthModal(btn.dataset.healthAdd,getTodayISO())));
    document.getElementById('progress-health-grid').querySelectorAll('[data-health-detail]').forEach((btn)=>btn.addEventListener('click',()=>renderHealthDetail(btn.dataset.healthDetail)));
    document.getElementById('health-detail-back').addEventListener('click',()=>{
      uiState.healthDetail='';
      document.getElementById('progress-health-detail').classList.add('hidden');
      document.getElementById('progress-health-grid').classList.remove('hidden');
    });
    document.getElementById('photo-compare-a').addEventListener('change',(e)=>{uiState.photoCompareA=e.target.value;renderPhotoJournalTab();});
    document.getElementById('photo-compare-b').addEventListener('change',(e)=>{uiState.photoCompareB=e.target.value;renderPhotoJournalTab();});

    // Profile events
    document.getElementById('profile-info-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const heightValue = document.getElementById('profile-height').value;
      const heightCm = parseOptionalNumber(heightValue);
      if (heightValue !== '' && (heightCm === null || heightCm < 50 || heightCm > 260)) {
        showToast('Height must be between 50 and 260 cm.', true);
        return;
      }
      state.profile.name = document.getElementById('profile-name').value.trim();
      state.profile.heightCm = heightCm;
      state.profile.weightUnit = document.getElementById('profile-weight-unit').value;
      state.profile.waterUnit = document.getElementById('profile-water-unit').value;
      const newTheme = document.getElementById('profile-theme').value;
      applyTheme(newTheme, false);
      saveState();
      renderProfile();
      renderHeaderGreeting();
      showToast('Profile settings saved.');
    });

    document.getElementById('profile-targets-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.targets.water = Math.max(1, parseOptionalNumber(document.getElementById('target-water').value) || 2500);
      state.targets.sleep = Math.min(24, Math.max(0.5, parseOptionalNumber(document.getElementById('target-sleep').value) || 7));
      state.targets.steps = Math.max(1, parseOptionalNumber(document.getElementById('target-steps').value) || 7000);
      saveState();
      renderProfile();
      showToast('Daily targets saved.');
    });

    document.getElementById('btn-export-json').addEventListener('click', exportBackupJSON);
    document.getElementById('import-json-input').addEventListener('change', handleImportFileSelected);
    document.getElementById('btn-reset-data').addEventListener('click', () => {
      confirmAction({
        title: 'Reset All Local Data',
        message: 'This will permanently erase all workouts, weights, health logs, photos, and settings stored in this browser. Export a JSON backup first if you want to keep your history.',
        confirmLabel: 'Erase All Data',
        danger: true,
        onConfirm: () => {
          const currentTheme = state.profile.theme;
          state = createDefaultState();
          state.profile.theme = currentTheme;
          saveState();
          renderActiveSection();
          showToast('All local data cleared.');
        }
      });
    });
  }

  let chartResizeTimer = null;

  function init() {
    window.addEventListener('resize', () => {
      window.clearTimeout(chartResizeTimer);
      chartResizeTimer = window.setTimeout(() => renderActiveSection(), 150);
    });
    window.addEventListener('orientationchange', () => {
      window.clearTimeout(chartResizeTimer);
      chartResizeTimer = window.setTimeout(() => renderActiveSection(), 150);
    });
    loadState();
    document.getElementById('compare-weekday-select').value = uiState.compareWeekday;
    bindEvents();
    renderActiveSection();
    window.setInterval(updateHomeClock, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();