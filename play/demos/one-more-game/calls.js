// Match commentary from the original tactical decision tables.
const callText = {
  "decision.waveGroup.context": [
    "{location}: you are holding a safe side lane as the next wave approaches. Four enemies show in mid against your teammates; staying earns farm, but grouping may change the fight.",
    "{location}：你在安全的边线等下一波兵。对方四人已经在中路露头，队友正被往后压；留下能收兵，赶去却可能改写这波交火。"
  ],
  "decision.waveGroup.choice.group": [
    "Leave the wave and group mid",
    "放下兵线，赶去正面"
  ],
  "decision.waveGroup.group.good": [
    "The team waits, then turns together when you reach the flank. Two overextended opponents fall and all five allies survive; the side wave is lost, but the fight is won.",
    "队友等到了你的侧翼，随后一起回头。对方站得过深的两人被收掉，我方五人全在；边线漏了一波，正面却打出零换二。"
  ],
  "decision.waveGroup.group.bad": [
    "You are still crossing your jungle when an ally engages too soon. One teammate falls before you reach mid; you join the survivors behind the turret instead of chasing into a lost fight.",
    "你还在穿过己方野区，队友就先开了。赶到中路前，我方已有一人阵亡；你接上剩下的人退回塔后，没有再追进输掉的团战。"
  ],
  "decision.waveGroup.choice.catchWave": [
    "Catch the wave; call the team back",
    "先收兵，明确喊队友后退"
  ],
  "decision.waveGroup.catchWave.good": [
    "Your teammates yield a little ground without losing anyone. You collect the wave and push it away from the turret; neither side gets a kill, and your next move can start with the lane secure.",
    "队友让出一点位置，没有送人。你把兵线收下，再往塔外推开；双方零人头，至少下一步行动前，这条边线稳住了。"
  ],
  "decision.waveGroup.catchWave.bad": [
    "The wave reaches you just as a teammate ignores the retreat call. One ally is caught in mid. You finish clearing under safety, but the farm does not erase that lost player.",
    "兵线刚到，正面就有人没听撤退信号，被对方留下。我方阵亡一人；你在安全位置清完兵，也清不掉这一波少人的代价。"
  ],
  "decision.waveGroup.choice.hover": [
    "Hover behind mid without committing",
    "先靠中，在侧后方接应"
  ],
  "decision.waveGroup.hover.good": [
    "An enemy chases past their front line and finds you waiting. Your team collapses on that single target for one clean kill, then stops instead of turning it into another chase.",
    "对方一人追过了前排，正撞上你的接应位置。我方一起转火收掉这个落单目标，拿下一杀后就停手，没有再追第二段。"
  ],
  "decision.waveGroup.hover.bad": [
    "A ward reveals your approach, and the enemy backs away before you can close. Nobody dies, but the half-cleared side wave is gone and your surprise angle earns nothing.",
    "眼位照出了你的路线，对方在你贴近前先退开。没人阵亡，但边线那半波兵已经漏掉，这次绕位也没换到机会。"
  ],
  "decision.baseRace.context": [
    "{location}: you are defending your own exposed Nexus while the enemy commits to your base. An allied melee minion is already near their bot inhibitor, their Nexus is exposed too, and your Teleport is ready. A four-second channel could reach the opposite base, but leaves your teammates defending without you.",
    "{location}：你正在自家裸露的基地前防守，对方已经把人压了过来。敌方下路高地附近有一只己方近战小兵，对面的基地也裸露着，你的传送已经转好。4秒读条能换到另一端，但这4秒和之后的守家，都得交给队友。"
  ],
  "decision.baseRace.choice.teleport": [
    "Channel Teleport onto the allied minion",
    "传送己方小兵，赌一波拆家"
  ],
  "decision.baseRace.teleport.good": [
    "The four-second channel completes uninterrupted. You land beside the allied minion, reach the exposed Nexus and keep attacking while your teammates delay at home. The enemy Nexus breaks first: the match ends in victory, with no additional champion kill.",
    "4秒读条没有被打断。你落在己方小兵旁，沿兵线走到裸露的敌方基地前连续普攻；队友在家拖住最后一点时间。对方水晶先碎，比赛直接结束，我方获胜，没有新增英雄击杀。"
  ],
  "decision.baseRace.teleport.bad": [
    "Teleport completes and you land beside the allied minion, but an enemy defender has recalled in time. You are caught before breaking the Nexus; one ally falls, and the survivors at home must hold without the promised finish.",
    "传送完成，你落到己方小兵旁，可对方回防的人已经赶到。基地还没拆掉，你就被包住，我方一人阵亡；家里的队友只能继续守，没等到预想中的收尾。"
  ],
  "decision.baseRace.choice.defend": [
    "Stay and focus the attacker at home",
    "留守基地，先集火进来的人"
  ],
  "decision.baseRace.defend.good": [
    "The focused attacker falls before another hit can land on the Nexus. The enemy backs away without a return kill; your base survives and Teleport remains available for a later decision.",
    "被集火的人在补出下一下基地普攻前先倒下。对方没换到人，只能向外退开；自家基地保住，传送也还留在手里，零换一。"
  ],
  "decision.baseRace.defend.bad": [
    "Your damage splits between the wave and two attackers. One teammate is killed trying to cover the Nexus, and the survivors must withdraw to the fountain edge to stop a second death.",
    "伤害被兵线和两个不同目标分散，一名队友为了挡在基地前被集火带走。存活的人只能先往泉水边收缩，避免再倒第二个，我方损失一人。"
  ],
  "decision.baseRace.choice.reset": [
    "Refill at the fountain, then defend together",
    "先到泉水补状态，再一起守"
  ],
  "decision.baseRace.reset.good": [
    "The brief refill lets the defenders clear the wave without a death. Both teams stop short of destroying the Nexus, and the match continues with your home formation restored.",
    "这次短暂补给让守家的人撑住了清线过程，没人阵亡。两边都没能拆掉基地，比赛继续，你们重新站成一条能互相照应的防线。"
  ],
  "decision.baseRace.reset.bad": [
    "The enemy takes free hits while you refill, leaving the Nexus dangerously low. Nobody dies and the base still stands, but your team gives up the pressure window that might have pushed the attackers back.",
    "你补给时，对方多白打了几下基地，水晶血量已经危险。双方没有新增阵亡，基地也还站着，可原本能把对手赶走的那一小段窗口已经错过。"
  ],
  "decision.objectiveCall.context": [
    "{location}: your team is near the drake, but the pit and its far entrance are not fully warded. The enemy jungler is missing. You can establish vision, look for the first player to check, or delay until the map gives a clearer answer.",
    "{location}：队伍已经靠近小龙，但坑内和另一侧入口的视野还没补齐，对方打野也没有露头。可以先把眼位做稳，等探路的人，或者暂缓这次行动，等地图多给一点答案。"
  ],
  "decision.objectiveCall.choice.vision": [
    "Sweep together and secure the entrances",
    "抱团排眼，先控入口"
  ],
  "decision.objectiveCall.vision.good": [
    "The sweep reveals an enemy waiting behind the wall, who backs away instead of fighting your five. No one dies and the river approach is secured; the drake itself is still untouched.",
    "排眼照出了贴墙等人的对手，对方看到五人一起过来，只能先退。双方无人阵亡，河道入口稳住了，小龙本身还没有开始打。"
  ],
  "decision.objectiveCall.vision.bad": [
    "One ally steps into the far brush before the rest can cover. The enemy catches that player for a kill; your team pulls away from the pit and abandons the vision contest for now.",
    "一名队员先踩进另一侧草丛，队友还没能覆盖到那个位置，就被对方先手击杀。我方损失一人，只能先离开龙坑，暂时让出这轮视野争夺。"
  ],
  "decision.objectiveCall.choice.pick": [
    "Wait in cleared vision for a scout",
    "卡住清好的视野，等探路的人"
  ],
  "decision.objectiveCall.pick.good": [
    "An enemy walks in alone to check the pit and is caught before help arrives. Your team takes one kill without a death, then regroups with the drake still available for a later call.",
    "对方一人独自上来查坑，支援还没到就被一起留下。我方零换一拿下人头，再先把队伍站好；小龙仍在，下一步再另做决定。"
  ],
  "decision.objectiveCall.pick.bad": [
    "The enemy checks from range and finds your waiting angle. A flank reaches one isolated ally for a kill; your survivors retreat without starting the drake.",
    "对方远远探出视野，提前看到了你的埋伏。侧翼再绕来抓住一名脱节队员，我方损失一人，存活的人直接撤退，没有再开小龙。"
  ],
  "decision.objectiveCall.choice.delay": [
    "Delay; clear mid and wait for information",
    "先缓一缓，清中线等信息"
  ],
  "decision.objectiveCall.delay.good": [
    "The enemy jungler finally appears on the other side of the map. Nobody dies, and your team can approach the river together with a clearer count of threats; no objective has been taken during the wait.",
    "对方打野终于在地图另一侧露头。双方没有新增阵亡，我方能带着更明确的人数信息重新一起靠河道；小龙还在，这次也知道该防哪边。"
  ],
  "decision.objectiveCall.delay.bad": [
    "The enemy uses the delay to replace its river wards and force your team farther back. Nobody dies, but the next approach is harder and the original window has passed.",
    "对方趁等待补回河道眼位，把我方的位置越压越远。双方没有人头变化，但下一次再靠过去更难，刚才那段相对空的窗口已经过去。"
  ]
};

// Original chance, energy, kill and momentum changes for this fixture.
const fixture = [
  {
    "id": "waveGroup",
    "options": [
      {
        "id": "group",
        "chance": 0.58,
        "energy": -4,
        "good": [
          2,
          0
        ],
        "bad": [
          0,
          1
        ],
        "gain": 0.08,
        "loss": -0.07,
        "terminal": false
      },
      {
        "id": "catchWave",
        "chance": 0.74,
        "energy": 2,
        "good": [
          0,
          0
        ],
        "bad": [
          0,
          1
        ],
        "gain": 0.04,
        "loss": -0.06,
        "terminal": false
      },
      {
        "id": "hover",
        "chance": 0.67,
        "energy": -2,
        "good": [
          1,
          0
        ],
        "bad": [
          0,
          0
        ],
        "gain": 0.05,
        "loss": -0.03,
        "terminal": false
      }
    ]
  },
  {
    "id": "objectiveCall",
    "options": [
      {
        "id": "vision",
        "chance": 0.76,
        "energy": -2,
        "good": [
          0,
          0
        ],
        "bad": [
          0,
          1
        ],
        "gain": 0.05,
        "loss": -0.065,
        "terminal": false
      },
      {
        "id": "pick",
        "chance": 0.56,
        "energy": -4,
        "good": [
          1,
          0
        ],
        "bad": [
          0,
          1
        ],
        "gain": 0.08,
        "loss": -0.08,
        "terminal": false
      },
      {
        "id": "delay",
        "chance": 0.82,
        "energy": 2,
        "good": [
          0,
          0
        ],
        "bad": [
          0,
          0
        ],
        "gain": 0.025,
        "loss": -0.03,
        "terminal": false
      }
    ]
  },
  {
    "id": "baseRace",
    "options": [
      {
        "id": "teleport",
        "chance": 0.48,
        "energy": -6,
        "good": [
          0,
          0
        ],
        "bad": [
          0,
          1
        ],
        "gain": 0.12,
        "loss": -0.12,
        "terminal": true
      },
      {
        "id": "defend",
        "chance": 0.74,
        "energy": -3,
        "good": [
          1,
          0
        ],
        "bad": [
          0,
          1
        ],
        "gain": 0.06,
        "loss": -0.08,
        "terminal": false
      },
      {
        "id": "reset",
        "chance": 0.82,
        "energy": 3,
        "good": [
          0,
          0
        ],
        "bad": [
          0,
          0
        ],
        "gain": 0.02,
        "loss": -0.035,
        "terminal": false
      }
    ]
  }
];
