

_Article_ 

# **Adaptive Path Planning for UAV-Based Pollution Sampling** 

## **Mateusz Kosior , Piotr Przystałka and Wawrzyniec Panfil *** 

Department of Fundamentals of Machinery Design, Faculty of Mechanical Engineering, Silesian University of Technology, 44-100 Gliwice, Poland; mateuszkosior0@gmail.com (M.K.); piotr.przystalka@polsl.pl (P.P.) ***** Correspondence: wawrzyniec.panfil@polsl.pl (W.P) 

**Abstract:** Unmanned Aerial Vehicles (UAVs) continue to gain popularity in applications such as military reconnaissance, environmental monitoring in remote locations, and package delivery. HighAltitude Long-Endurance (HALE) UAVs can remain airborne for extended periods, enabling air pollution measurements to be conducted across a wide range of altitudes, from a few hundred meters above ground level to the lower stratosphere. However, the challenges posed by dynamic environmental conditions and strict energy limitations necessitate the use of adaptive path planning algorithms that account for UAV and environmental models. To address these challenges, we propose a two-tier Adaptive Path Planner (APP), which comprises a Global Path Planner (GPP) and a Local Path Planner (LPP). The GPP, operating offline, generates obstacle-free, energy-efficient paths that adhere to the UAV’s kinematic constraints, while the LPP dynamically recalculates alternative routes in real time when obstacles arise. The APP leverages a novel data-driven environmental model, integrating terrain, wind, airspace, and measurement maps. Extensive Model-in-the-Loop testing was conducted to evaluate various single-objective optimization algorithms for the GPP. Subsequently, the APP was successfully validated in simulation scenarios inspired by real-world pollution monitoring missions conducted in Poland and the Arctic. Additionally, the proposed approach was tested under real-world conditions, demonstrating significant application potential. A comparative analysis of the generated paths demonstrated that the APP effectively replaces human operators. Further testing confirmed the APP’s capability for adaptive re-planning during mission execution. 

**Keywords:** path planning; UAVs; pollution sampling; optimization; adaptivity; environment models 

**Citation:** Kosior, M.; Przystałka, P.; Panfil, W. Adaptive Path Planning for UAV-Based Pollution Sampling. _Appl. Sci._ **2024** , _14_ , 12065. https:// doi.org/10.3390/app142412065 

Academic Editor: Andrea Prati 

Received: 23 November 2024 Revised: 14 December 2024 Accepted: 19 December 2024 Published: 23 December 2024 



**Copyright:** © 2024 by the authors. Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license (https:// creativecommons.org/licenses/by/ 4.0/). 

## **1. Introduction** 

Unmanned Aerial Vehicles (UAVs) have witnessed a steady rise in popularity across diverse applications, including military operations, environmental monitoring, and delivery systems [1–3]. As noted by Cifaldi et al. [4], the development of Remotely Piloted Aircraft Systems (RPASs) began in the mid-1800s, marking the start of their evolution. Zhao et al. observed an increasing trend in the number of publications related to UAV path planning. From 2008, the growth rate was moderate during the initial seven years. Between 2014 and 2016, the trend experienced minor fluctuations. However, a notable rise in the number of publications was reported for 2017 and 2018 [5]. Pehlivanoglu et al. suggested that UAVs could achieve greater cost-efficiency and effectiveness by acquiring the capability to intelligently adapt their internal plans in response to environmental changes. Adaptive path planning is among the key areas that could significantly benefit from enhanced autonomy [3]. Consequently, path planning and trajectory generation [6] are essential for advancing Unmanned Aerial Systems (UASs). These processes enable UAVs to determine efficient and safe routes through an environment while adhering to specific constraints [6]. It is crucial to recognize that obstacles in aviation are not limited to solid objects; weather conditions also significantly influence flight safety. Garcia et al. highlighted that adverse weather has been a major factor in many fatal aircraft accidents. UAVs, being generally smaller than manned aircraft, are even more vulnerable to unfavorable weather conditions. Therefore, avoiding hazardous weather is a critical consideration 

_Appl. Sci._ **2024** , _14_ , 12065. https://doi.org/10.3390/app142412065 

https://www.mdpi.com/journal/applsci 

_Appl. Sci._ **2024** , _14_ , 12065 

2 of 37 

for unmanned flights [7]. In their 2020 study, Dhulkefl et al. emphasized the significant attention UAVs have garnered over the past decade, spanning both military and civilian applications [1]. UAVs are commonly deployed for tasks deemed repetitive, non-essential, or hazardous for human operations [6]. 

The deployment of UAVs on the battlefield represents a clear trend in the evolution of modern aerial weaponry [8,9]. Ling and Hao observed growing utilization of UAVs in military missions, which include activities such as target detection and destruction, close-range reconnaissance, electronic warfare, precision strikes, high-resolution video recording, and damage assessment [3,9]. Additionally, drones are frequently used for tracking, protecting, and providing surveillance for ground-based vehicles [10]. Multi-UAV convoys have proven to be particularly effective for these operations [11]. Research on UAV technologies is considered to be a cornerstone for enhancing air force battle capabilities, closely tied to national security [8]. 

Civilian UAV applications are particularly prevalent in Europe. Research by Cifaldi et al. indicated that, as of April 2016, Europe accounted for 2500 UAV operators, surpassing the 2342 operators registered in the rest of the world. Furthermore, they suggested that the UAV industry could represent 10 percent of the aviation market, with the annual demand expected to rise to EUR 10 billion by 2035 and surpass EUR 15 billion by 2050 [4]. Tasks such as reconnaissance, search and rescue missions, weather monitoring, aerial mapping, and cinematography are encompassed within civil UAV applications [3,6]. In construction, UAVs are employed for continuous site monitoring, accessing hazardous or hard-to-reach areas, and facilitating reconstruction after a disaster [12]. 

The limited capacity of fuel tanks or batteries imposes constraints on many UAV missions. To overcome this, solar-powered UAVs are frequently employed, with HighAltitude Long-Endurance (HALE) UAVs forming a significant subcategory. These highly efficient unmanned aircraft operate at altitudes between 20 and 100 km, above conventional atmospheric flight and below spacecraft trajectories [13]. Depending on platform efficiency and solar availability, HALE UAVs have the potential for indefinite flight durations. Their maneuverability positions them as viable alternatives to balloons and airships. Additionally, HALE UAVs can act as measurement platforms or substitutes for satellites, commonly referred to as High-Altitude Pseudo-Satellites (HAPSs) [13]. A review by the EU on black carbon (BC) [14] highlights the essential contribution of observations from aircraft and ships in investigating episodes of pollutant transport regarding long distances. At an altitude of 20 km, the atmospheric density is no more than 10% of that at sea level, resulting in minimal dynamic pressure required to sustain lift. This limitation is offset by the need for high velocities [13]. Achieving high altitudes is particularly challenging for aircraft with limited battery capacity. However, once this altitude is reached, it provides access to an almost unlimited source of solar energy. This potential has inspired numerous research teams to pursue the development of such aircraft since Sunrise, the first solar-powered flight, in 1974 [13]. 

This capability is especially critical for addressing global challenges such as monitoring pollutants like BC, which play a significant role in atmospheric dynamics and climate change. Forest fires and contrails generated by air movements in the tropopause are primary contributors to the transport of BC [15]. BC is described by Gilardoni et al. as “a component of submicrometer aerosol particles” that influences the regional radiation balance by absorbing solar radiation (direct effect), reducing the albedo of snow and ice surfaces after deposition, and altering cloud distribution and radiative properties [16]. However, as highlighted in [14], intensive field campaigns for BC observations incur significant costs. Thus, the development of energy-efficient, largely autonomous, and cost-effective scientific platforms becomes essential for studying the sources, sinks, and transport mechanisms of BC. These platforms also play a vital role in advancing our understanding of the impact of natural and anthropogenic aerosol transport on clouds and their properties [15]. 

_Appl. Sci._ **2024** , _14_ , 12065 

3 of 37 

The research presented in this paper is closely tied to the primary objective of the international LEADER project–”Long-endurance UAV for collecting air quality data with high spatial and temporal resolutions”. The project, realized under the “Applied Research” program within the Norwegian Financial Mechanisms 2014–2021, aims to develop a HALE UAV as a flying research platform for atmospheric measurements, such as aerosol sampling [15], smog profiling, and BC measurements. The LEADER project focuses on creating a UAV that is capable of long-term flights to collect air quality data over large areas, addressing the need for detailed atmospheric monitoring. The LEADER project is conducted by an international consortium comprising the following partners: SUT—Silesian University of Technology (Poland), UW—University of Warsaw (Poland), NORCE—NORUT (Norway), and ELAB—SkyTech eLab LLC (Poland). The previous research conducted as part of the LEADER project focused on enhancing the energy autonomy, aerodynamic efficiency, and design methodologies of Unmanned Aerial Vehicles (UAVs) through Model-Based Design (MBD). Methods such as optimizing UAV structural shapes using parametric geometry models enable reductions in aerodynamic drag and structural weight [17]. Additionally, solar-powered systems enable extended flight durations, supported by advanced simulation models [18,19]. The integration of MBD into the design process facilitates rapid evaluation and optimization of load-bearing structures, as demonstrated in HALE-class UAVs [20]. These studies drive innovative UAV solutions, particularly for long-endurance missions. 

For pollution measurements at higher altitudes, the HALE UAV developed under the LEADER project must sustain extended flight times, addressing the significant challenges posed by limited energy resources and stricter kinematic constraints compared to platforms like multirotors. To meet these challenges, this study introduces a two-level Adaptive Path Planner (APP), which integrates advanced optimization and adaptive planning methods specifically designed for fixed-wing UAVs. The APP consists of a Global Path Planner (GPP), responsible for generating energy-efficient, kinematically feasible paths, and a Local Path Planner (LPP), which dynamically recalculates routes in response to changing environmental conditions or unforeseen obstacles. This paper examines two distinct scenarios related to air pollution in Poland and the Arctic. The first scenario focuses on smog profiling in Poland. In 2018, the WHO air pollution database ranked Zywiec as the<sup>˙</sup> second most polluted city in Poland, with the PM2.5 levels exceeding 40 µg/m<sup>3</sup> . Zywiec<sup>˙</sup> was also identified as the fourth most polluted city in the European Union [21]. The second scenario focuses on the BC concentrations over the Kongsvegen glacier in Svalbard. 

This methodological approach is critical for ensuring mission safety and reliability while minimizing energy consumption. The APP leverages a robust environment modeling approach to account for terrain, wind conditions, and airspace constraints, enabling realtime adaptability during missions. By combining path optimization with adaptive replanning capabilities, the APP enhances operational efficiency, demonstrating its potential as a transformative tool for long-endurance pollution monitoring missions. 

The rest of the paper is organized as follows. Section 2 reviews the related work in the field of UAV path planning, highlighting the existing approaches and their limitations. Section 3 presents the proposed methodology, detailing the structure and functionality of the APP. Section 4 discusses the experimental setup, including test scenarios and evaluation metrics, followed by a presentation of the results. Section 5 includes a comprehensive discussion of the results achieved by the APP in simulations and in real conditions. Moreover, that section outlines the future research directions. Section 6 concludes the paper. 

## **2. Related Work** 

Path planning for UAVs involves determining an optimal collision-free route between two points while addressing various constraints, such as energy efficiency, terrain complexity, and real-time obstacle avoidance [22,23]. This challenge is further amplified in pollution sampling scenarios, where UAVs must balance precise coverage of sampling points with constraints such as limited battery life and dynamic environmental condi- 

_Appl. Sci._ **2024** , _14_ , 12065 

4 of 37 

tions [24]. The field has evolved significantly, with path planning algorithms broadly categorized into three groups: classical, intelligent, and hybrid approaches. 

Classical algorithms, such as A* and Dijkstra, rely on deterministic graph-based methods to calculate optimal paths in static environments [22,25]. These methods offer reliability and precision but often struggle in dynamic or high-dimensional scenarios due to their computational overhead. Variants like Theta* and multi-layer step-search strategies have been developed to improve path smoothness and efficiency [22,23]. Sampling-based methods, such as Rapidly Exploring Random Trees (RRT) and Probabilistic Roadmaps (PRM), excel in navigating sparse obstacle environments but may produce suboptimal paths [24]. 

Intelligent algorithms leverage techniques such as genetic algorithms (GAs), particle swarm optimization (PSO), and reinforcement learning to adapt dynamically to environmental changes [23,24]. These approaches excel in handling uncertainties and optimizing paths under dynamic constraints but often come at the cost of increased computational complexity [26]. For example, particle swarm optimization has been applied successfully to UAV path planning, enabling efficient obstacle avoidance in real time by dynamically adjusting path weights [23,24]. Similarly, reinforcement-learning-based methods show promise in developing adaptive strategies for UAV navigation, especially in unknown or partially mapped environments [27]. 

Hybrid methods combine the strengths of classical and intelligent approaches to address their individual limitations. For instance, APPATT (Tangent Intersection and Target Guidance), a hybrid algorithm, demonstrates the ability to generate smooth, energy-efficient paths by integrating heuristic rules and environmental modeling [25]. Another example is the dual-layer optimization method that combines an enhanced A* algorithm with the Dynamic Window Approach (DWA), achieving high efficiency and real-time adaptability in obstacle-rich environments [22]. 

Pollution sampling introduces additional complexities to UAV path planning as it often requires covering dispersed sampling points under uncertain and dynamic conditions. These tasks necessitate advanced algorithms capable of integrating environmental data, adjusting to real-time sensor feedback, and minimizing energy consumption [23,28]. For instance, path planners incorporating environmental models, such as obstacle coverage metrics and adaptive heuristics, have shown significant improvements in efficiency and adaptability [22,25]. Such advancements are particularly relevant for applications like air quality monitoring, where UAVs must navigate dense urban areas while sampling pollutants at multiple altitudes [27]. 

## **3. Materials and Methods** 

The Adaptive Path Planner (APP) comprises two main components: the Global Path Planner (GPP) and the Local Path Planner (LPP). The GPP is responsible for generating a near-optimal solution based on the specific objectives outlined in the mission scenario. It outputs a set of sparsely positioned global waypoints that outline the path, as well as an initial route constructed from densely spaced local waypoints. The LPP operates at a lower level, recalculating collision-free paths connecting the global waypoints determined by the GPP. Its output is limited to local waypoints. The UAV’s flight controller ensures low-level reactivity to dynamic obstacles. However, this component lies outside the scope of the APP. A similar framework was implemented by Alvear et al. in their chemotaxis-driven guidance system for multirotors. Their solution utilized a higher-level computer (Raspberry Pi) for guidance and a separate board (Pixhawk) to manage the UAV’s controller [29]. While this approach was effective for multirotors, it is less suitable for fixed-wing UAVs, which operate under more stringent constraints. 

## _3.1. Operational Scenarios for APP Development_ 

The APP is a critical module for UAV navigation, designed to meet the challenges of complex, dynamic mission scenarios by integrating the GPP and LPP. The development and testing of the APP were based on twelve carefully designed mission scenarios, each 

_Appl. Sci._ **2024** , _14_ , 12065 

5 of 37 

presenting unique assumptions, constraints, and goals. These scenarios not only defined the requirements for APP’s algorithms but also provided a rigorous framework for validating its performance. By addressing challenges such as static and dynamic obstacle avoidance, energy efficiency, and adaptability, the APP ensures robust path planning for fixed-wing UAVs. 

In the first scenario, a UAV performing a mission over a mountainous area faces an emergency, such as communication loss with the Ground Control Station (GCS) or hazardous weather conditions. The APP guides the UAV to a predefined landing spot by generating a safe path to the landing approach point, considering the complex terrain of the Rysy peak in Poland. The heightmap for this challenging environment was prepared using GIS data to ensure accuracy in the simulation (Figure 1a). Another scenario simulates a UAV attempting to land at Zar Airport but encountering adverse tailwind conditions.<sup>˙</sup> The APP dynamically recalculates a new trajectory, redirecting the UAV to approach the landing site from the opposite direction. This scenario evaluates the APP’s ability to adapt in real time to environmental changes while maintaining operational safety (Figure 1b). In the next scenario, the HALE UAV reaches the landing point at Zar Airport (EPZR), where<sup>˙</sup> control is expected to transfer to a human operator for manual landing. However, the operator is unavailable, and the UAV is instructed to circle around the landing site while awaiting further commands. The dynamic path planner generates the circling trajectory around the landing point. This scenario uses the Zar<sup>˙</sup> Airport heightmap. Two landing spots are defined, with the second selected if the first becomes invalid (Figure 1c). 

In the 4th mission (Figure 1d), the HALE UAV conducts a complete measurement operation over the city of Zywiec,<sup>˙</sup> Poland. After taking off manually from Zar<sup>˙</sup> Airport (EPZR), control is handed over to the UAV’s autonomous system. The UAV flies to Zywiec<sup>˙</sup> and performs a zigzag pattern over the city to collect measurements, maintaining an altitude of at least 300 m above ground level (AGL). Upon completing the measurements, the UAV returns to the landing start point near Zar Airport, where a human operator takes<sup>˙</sup> over for manual landing. The dynamic path planner generates the full trajectory, including the transition from the takeoff endpoint to the measurement zone and back to the landing point. The scenario assumes no unexpected disturbances, with static obstacles only and a simplified head-on landing approach. The mission utilizes a heightmap of Zywiec and its<sup>˙</sup> surroundings prepared using GIS data. The UAV’s yaw angle during measurements is not critical. A similar mission (Figure 1e) involves profiling at higher altitudes; the HALE UAV performs a complete measurement operation over the city of Zywiec,<sup>˙</sup> Poland, focusing on high-altitude profiling. The UAV takes off manually from Zar Airport (EPZR) before<sup>˙</sup> control is transferred to its autonomous system. The UAV approaches Zywiec and climbs to<sup>˙</sup> a designated altitude upon reaching the first measurement point. It flies above the city while maintaining a minimum altitude of 300 m above ground level (AGL). After completing the profiling, the UAV descends in a helical pattern back to the first measurement point and returns to the landing start point at Zar Airport.<sup>˙</sup> A human operator then takes over to perform the landing manually. The dynamic path planner generates the entire route, from the end of the takeoff phase to the measurement operation and back to the landing point. Static obstacles are considered, and the mission is assumed to proceed without unexpected disturbances. Safety regulations, including altitude requirements over the city, are enforced in the trajectory design. This mission tests the UAV’s ability to conduct high-altitude profiling with precise path control. 

Another scenario involves air pollution profiling around Zywiec, where the APP gener-<sup>˙</sup> ates paths encircling the city to capture spatial variations in pollution levels. The UAV takes off manually from Zar Airport and transitions to autonomous control upon completing<sup>˙</sup> the takeoff phase. It then approaches Zywiec and follows a circular trajectory around the<sup>˙</sup> city, taking measurements while maintaining the required altitude. After completing the profiling, the UAV returns to the airport, where control is handed back to the operator for manual landing. This scenario highlights the APP’s capability to design efficient circular trajectories for comprehensive data collection around urban areas (Figure 1f). For vertical 

_Appl. Sci._ **2024** , _14_ , 12065 

6 of 37 

profiling over Gliwice, the APP integrates altitude changes into its path planning to map pollution levels across different atmospheric layers. The UAV takes off manually from Gliwice-Trynek Airport and transitions to autonomous control to climb to the required altitude. It performs a profiling mission by flying over the city, gliding down to lower altitudes, and then returning to the airport. The mission ensures accurate 3D mapping of smog distribution while maintaining safe and efficient trajectories. This scenario demonstrates the APP’s ability to plan complex vertical profiles in urban environments, considering both ascent and descent phases (Figure 1g). 

Another scenario (Figure 1h) involves vertical profiling over Gliwice-Trynek Airport, where the APP generates paths to support measurements of biomass burning and mineral dust distribution. After taking off manually from Gliwice-Trynek Airport (EPGL), the UAV transitions to autonomous control and climbs to an altitude of approximately 10,000 m above ground level (AGL) while remaining above the airport. Once the required altitude is reached, the UAV glides back down to 100 m AGL before returning to the landing start point. Control is then handed back to the human operator for manual landing. This scenario highlights the APP’s ability to plan precise vertical trajectories for scientific data collection, considering both ascent and descent phases. The mission scene is modeled using GIS data, ensuring realistic heightmap representation of the Gliwice area. It demonstrates the APP’s capability to handle 3D trajectory optimization for high-altitude profiling with efficient and safe flight paths. In the next mission (Figure 1i), the HALE UAV performs vertical aerosol transport profiling near Gliwice. After taking off manually from Gliwice-Trynek Airport (EPGL), control is passed to the autonomous system. The UAV climbs over rural areas to reach an altitude of 2500 m AGL, then flies above the city, gliding down to 500 m AGL. It returns to the airport, where control is handed back to the human operator for manual landing. The APP plans the entire trajectory, including altitude changes and safe navigation over rural and urban areas. This mission supports aerosol transport measurements under varying conditions, ensuring efficient and precise data collection. 

In the Arctic, the APP supports a mission identifying aerosol layers near Ny-Ålesund, Norway. The planner generates energy-efficient, low-altitude paths in extreme weather conditions, showcasing its robustness in remote environments (Figure 1j). Similarly, a longdistance flight over the Kongsvegen glacier requires the APP to optimize energy consumption while maintaining continuous data collection (Figure 1k). A longitudinal mission across Spitsbergen challenges the APP to plan global waypoints for extended operations, balancing energy efficiency with environmental adaptability. This scenario validates the APP’s ability to manage large-scale missions in complex and changing environments (Figure 1l). 

These scenarios form the foundation of the APP’s design and validation, demonstrating its capacity to address diverse operational challenges and ensuring safe, adaptive, and efficient UAV navigation. The following sections detail the methodologies, algorithms, and results designed and refined based on these use cases. 

## _3.2. Methodology for Mission Planning_ 

A typical methodology for mission planning and execution using the Adaptive Path Planner (APP) is illustrated in Figure 2. The mission planning process begins at the Ground Control Station (GCS), where the team utilizes current weather data and forecasts and optionally projected pollution concentrations to draft a comprehensive plan. This includes outlining the flight zone, developing a measurement strategy, and finalizing essential payload configuration for the UAV. 

_Appl. Sci._ **2024** , _14_ , 12065 

7 of 37 















































































































<!-- Start of picture text -->
phen<br><!-- End of picture text -->



**Figure 1.** Visualization of mission use cases for Adaptive Path Planner development. 

_Appl. Sci._ **2024** , _14_ , 12065 

8 of 37 



<!-- Start of picture text -->
Plan the mission<br>‘SHUT DOWN,<br>Build emvironment map @<br>a Init APP<br>B| | (Panlocal globalpath pathusing andGPP_initial<br>No} Failea]<br>(alate in simulation —tres Inatze UAV<br>‘Simulation<br>needed, re-pan tne local path | ss Take off manually<br>pane t S| & fly to first waypoint<br>[Lost connection] waypointFlan Weal pathousing onboard ex ibaLPP<br>g| Fly autonomously along local path<br>| [Error]<br>2] reached<br>faytome<br>a (ro) Flan ocal pa howe<br>Land manualy<br>sHuT DOWN<br>& sendDeploy current racine postion ©)o ()<br><!-- End of picture text -->

**Figure 2.** Methodology for mission planning and execution using the APP framework. 

In the subsequent phase, an environment map is generated using input from human experts combined with data retrieved from external resources like weather forecasting systems or pre-calculated weather models. This map includes key features such as terrain elevation, airspace boundaries, and predicted wind dynamics. If estimated pollution concentration data were specified, the map would also incorporate a measurement layer. Once the environment map is prepared, it is delivered to the APP for further processing and beginning the initialization phase. 

In this phase, the GPP generates the global and initial local paths through the optimization of global waypoint locations and mission parameters. This process takes into account multiple optimization criteria, such as preferred flight zones, measurement-specific requirements, wind velocity, and estimated energy consumption. However, the global waypoints provided by the GPP serve only as approximations of the final route. They represent key positions that the UAV must reach while navigating along an adaptive local path. The planned path undergoes validation through simulation using Model-in-the-Loop (MIL) and/or Software-in-the-Loop (SIL) methodologies. Upon passing validation, the path requires final approval from a human operator. If it is not approved, the mission moves back to the planning phase. 

The finalized path is transmitted to the UAV. Prior to the start of the mission, the UAV undergoes initialization. Any detected errors are logged, and the system shuts down, resulting in mission termination. If no errors are identified, the mission proceeds, with a human pilot manually handling takeoff and guiding the UAV to the first global waypoint. 

_Appl. Sci._ **2024** , _14_ , 12065 

9 of 37 

Once this waypoint is reached, the autonomous system assumes control, directing the UAV along the pre-planned path. The global path can be adjusted mid-mission. Once the settings are updated, the APP re-initializes while the UAV stays airborne. The new path, if validated and approved, is sent to the UAV, and the LPP automatically adjusts to it if required. 

Should the next waypoint become unreachable or if the environment map is modified without providing a new local path, the LPP is activated to generate an alternative route to the next global waypoint. This local fallback path is calculated offboard at the GCS using the LPP and then transmitted to the UAV. In cases of communication loss, the LPP operates directly onboard the UAV. Depending on the specific scenario, onboard computations can be preconfigured to run by default. The UAV controller subsequently attempts to follow the path defined by the local waypoints. If an error is detected, the UAV plans a route to a predefined emergency landing site to execute a Return-To-Home (RTH) maneuver. In the event of a critical failure during RTH, the UAV transitions to emergency mode, deploying a parachute and transmitting a distress signal with its current location. Afterward, the UAV’s primary systems are powered down to ensure safety. The detailed behavior of the controller and the decision-making module supporting it represents a complex topic beyond the scope of APP. As such, these aspects are not explored further in this article. 

The outlined steps are performed iteratively until the UAV arrives at its designated final global waypoint. At this point, control is handed back to the human pilot, who manually lands the UAV, thereby concluding the mission. A more detailed description of the steps described here can be found in [30]. 

## _3.3. Problem Statement_ 

The performance of the GPP is heavily influenced by the overarching mission scenario _S_ , which is defined by mission parameters like measurement profiles, the positioning of human-specified waypoints, airspeed between waypoints, and other factors. They directly impact key criteria, including total flight distance, flight endurance, overall energy consumption, and the quality of the collected measurement data. As a result, these parameters must be carefully calibrated to align with the mission objectives. 

The primary goal of the optimization process is to identify the optimal mission scenario _S_ and the corresponding optimal values of mission parameters **p** to determine the most effective global path _P_<sup>_G_</sup> . This challenge represents a multi-objective optimization problem, which can be formulated as follows: 



In this context, _S_ and **p** serve as decision variables, as defined earlier. The function _cn_ represents the _n_ -th objective criterion within the set of non-conflicting goals, where _n_ = 1, 2, . . . , _N_ . The boundaries and constraints, collectively denoted by Ω, arise from general mission requirements, legal regulations, expert knowledge, and other factors. To simplify the problem in certain scenarios, the mission scenario _S_ can be determined using a subset of decision variables associated with the mission parameter **p** represented in a generalized vector form as follows: 



where **w** _n_ represents the _n_ -th vector of waypoints, with _n_ = 1, 2, . . . , _NG_ , and **g** denotes the vector of global mission-specific settings. _NG_ represents the total count of waypoints optimized by the GPP. The parameters in **w** _n_ are specified individually for each waypoint, whereas **g** contains parameters that apply universally to the entire mission. Each _global waypoint w_ is described as 



_Appl. Sci._ **2024** , _14_ , 12065 

10 of 37 

In this representation, _wx_ , _wy_ , and _wz_ define the desired positions of the UAV relative to the inertial reference frame _F_<sup>_i_</sup> . The variable _wχ_ specifies the UAV’s heading within _F_<sup>_i_</sup> . Consequently, each waypoint **w** represents a position characterized by four degrees of freedom. The vector **g** , in turn, is highly scenario-dependent and varies based on the specific mission _S_ . However, in a general context, it can be expressed as 



where _gn_ represents the _n_ -th parameter within a total of _Ng_ global mission parameters. 

An infinite number of local and global extrema are often exhibited by multi-objective problems. As a result, it is necessary to examine a set of solutions, each of which satisfies the defined objectives. To address this complexity, the widely used concept of Pareto optimality is employed [31]. A Pareto-optimal solution exists when no alternative solution can improve at least one objective without negatively impacting others. Here, the optimization process focuses on estimating basic measures as objectives, discussed in Section 4.3. Alternatively, the global criterion method can be used to convert the multi-objective cost function (1) into a single-objective problem [31]. In this approach, the indirect utility function is formulated in its simplest form as a meta-criterion function, derived by summing the individual objectives with assigned weights: 



Here, _ωn_ represents the weight assigned to the _n_ -th criterion _cn_ , and _Nc_ denotes the total number of criteria. The optimal solution is achieved when the criterion function _C_ reaches a relative minimum at **p**<sup>_∗_</sup> , expressed as 



Various optimization algorithms can be employed to address the problem formulated, (1) or (5). Since the objectives are stochastic and the decision variable vector **p** includes both continuous and discrete elements, the optimization process presents additional challenges. The environment model utilized in this research relies on numerical data and does not have an analytical representation. As a result, classical hard computing optimization techniques, such as those requiring analytical computation of gradients (e.g., Jacobian or Hessian matrices), cannot be applied. Furthermore, purely stochastic methods, such as Monte Carlo techniques, are insufficient for obtaining accurate solutions with guaranteed polynomial-time convergence. Instead, soft computing methods offer a viable alternative for identifying the global minimum of the cost function. In this study, several heuristic algorithms are utilized, including Improved Grey Wolf Optimizer (I-GWO) [32,33], particle swarm optimization (PSO) [34], genetic algorithm (GA) [35], and Ant Colony Optimization for continuous domains (ACOR) [36]. 

## **4. Experiments and Results** 

APP underwent verification and validation through a finite set of use cases, many of which were inspired by the LEADER project [15]. These use cases included scenarios such as smog distribution in Poland and BC measurements in Svalbard. 

Smog poses a significant issue in Poland, particularly during winter months when emissions from hard coal heating systems increase. While previous studies have examined smog concentrations at lower altitudes, the three-dimensional distribution of aerosols in urban and rural environments remains unexplored. To address this, low-altitude flights (1–2 km) are planned to measure vertical and horizontal gradients. These flights will primarily take place over the Central European Drone Demonstrator (CEDD) area, adhering to Poland’s legal regulations. Arctic missions under the LEADER project aim to study 

_Appl. Sci._ **2024** , _14_ , 12065 

11 of 37 

the impact of Short-Lived Climate Forcers (SLCFs) on the climate. A significant gap in SLCF data, particularly in the eastern Arctic, has been highlighted by the AMAP assessment [37]. These missions will take place in Svalbard, Norway, with a primary focus on areas around Ny-Ålesund, the Holtedahlfonna and Kongsvegen glaciers, and the eastern parts of Svalbard [15]. 

## _4.1. Experimental Setup—Modeling the Fixed-Wing UAV_ 

A reduced-order kinematic guidance model for fixed-wing UAVs, as detailed by Beard and McLain in [38], was employed. This model was adapted based on its MATLAB (2022b) implementation described in [39]. The controlled parameters include airspeed ( _v_<sup>_c_</sup> _a_<sup>), flight-path angle (</sup><sup>_γc_), and roll angle (</sup><sup>_ϕc_), each regulated via proportional controllers.</sup> Additionally, a PD controller is utilized for managing the roll angle ( _ϕ_ ). The adaptation introduces extra constraints influenced by altitude and course angle. 

APP generates a sequence of waypoints for the aircraft to follow. Given the stochastic nature of real-world flight conditions, the responsibility for precise waypoint tracking is delegated to the low-level controller, which lies beyond the scope of APP. Nonetheless, simulating this behavior is essential for validating the paths generated by the APP prior to deployment. The waypoint-following algorithm proposed by Park et al. [40] was utilized to control the virtual UAV. 

## _4.2. General Form of a Measurement Mission_ 

The placement of global waypoints along with mission-specific parameters, such as those defining the measurement path, is optimized by GPP. Nevertheless, the resulting path must comply with the UAV’s kinematic limitations. To minimize computational complexity, the GPP focuses solely on optimizing global waypoints, serving as control points that are connected using Dubins airplane paths to generate a smooth and kinematically feasible trajectory. For any given pair of control waypoints, the algorithm calculates all possible Dubins paths and selects the shortest one. Taking into account the above, consider the following example mission scenario: 

1. The UAV initiates its flight and proceeds to the region identified as having the highest pollution levels. 

2. It navigates the specified area following a predefined parametric measurement trajectory. 3. The aircraft completes the mission by returning to the designated landing site and safely landing. 

Takeoff and landing procedures are controlled separately, either manually by a human operator or via a specialized autonomous system, functioning independently from the planning algorithm. 

A parametric polygon, which defines the area designated for data collection, can represent the measurement path. This measurement polygon is subsequently transformed into a path using an area coverage algorithm tailored to the UAV’s kinematic limitations. For instance, the maximum coverage algorithm proposed by Torres et al. [41] can be utilized for this purpose. 

To cover the area uniformly in all directions, the measurement polygon should be a circle. It results from the assumption that the shape of the polluted area is not known a priori. The circle is approximated by a regular polygon to facilitate computation. Consequently, the optimized variables are ultimately expressed as 



where **W**<sup>_S_</sup> and **W**<sup>_G_</sup> represent the vectors of global waypoints leading from the takeoff endpoint to the start of the measurement path, and from the end of the measurement path to the landing initiation point, respectively. The start and goal points denote the locations where control is transferred to or from the path planner. 

_Appl. Sci._ **2024** , _14_ , 12065 

12 of 37 

Maintaining a uniform structure of the optimization vector throughout the process involves introducing variables _NS_ and _NG_ , which determine the number of waypoints utilized in **W**<sup>_S_</sup> and **W**<sup>_G_</sup> . The minimum value is 0, which applies when the start or goal waypoint can be directly connected to the measurement path using a single Dubins path. The maximum number of waypoints is specified by _NS_ and _NG_ . Additionally, the variable **w**<sup>_M_</sup> denotes the geometric center of the measurement polygon. Exact polygon shape is determined by parameters excluded from the GPP optimization process. 

The GPP can utilize a predefined preliminary path established by a human expert before the optimization begins. Moreover, the expert provides initial values for the optimization vector **p** , leveraging their knowledge and experience. The GPP subsequently improves upon this initial template by solving the optimization problem outlined earlier. 

## _4.3. Optimization Criteria_ 

The criteria employed by the GPP are designed to produce numerical values that are inversely proportional to the optimality of the solution. In other words, the further the solution deviates from the optimal one, the higher the criterion value, and, consequently, the cost function value increases. Table 1 explains the criteria used by the GPP. It is important to highlight that only a subset of these criteria is applied based on the selected scenario of the mission. Additionally, the set of criteria can be extended with others, such as considerations for aircraft icing, as discussed by Andrade in [42]. 

**Table 1.** Detailed criteria and their impact on UAV path planning in GPP. 

|**#**|**Criterion**|**Necessity**|**Comment**|
|---|---|---|---|
|1|Obstacle Avoidance|Required|Ensures that the UAV avoids infeasible regions, penalizing<br>any path that violates obstacle constraints.|
|2|Shortest Path|Optional|Minimizes the total distance traveled between control way-<br>points to reduce time and resources.|
|3|Wind Adaptation|Optional|Modifies the path based on wind conditions, applying heuris-<br>tic adjustments to maintain stability.|
|4|Energy Efficiency|Optional|Considers energy usage during flight, adding cost for routes<br>with higher consumption.|
|5|Pollutant Sampling Focus|Optional|Adjusts the path to prioritize areas with the highest pollu-<br>tant concentrations.|



## 4.3.1. Obstacle Avoidance 

Whenever the waypoints are positioned such that the shortest Dubins path _D_ , calculated for a given pair of control waypoints, intersects an obstacle, a penalty is imposed on the optimizer to implement obstacle avoidance. If a path passes below the ground level specified by the terrain map _Mt_ or crosses a no-fly zone (NFZ) defined by the regions of interest (ROIs) in the airspace map _Ma_ , the GPP considers it infeasible. Consequently, two components comprise the criterion function. 

The first component verifies whether any Dubins waypoint **w**<sup>_D_</sup> _n_<sup>alongthe shortest</sup> Dubins airplane path _D_ is located within the terrain, expressed as 



where _ND_ represents the number of Dubins waypoints spaced along _D_ . The spacing density is a configurable parameter within the GPP. The operator `free` ( _·_ ) returns 1 if **w** _n_<sup>_D_</sup> does not intersect the terrain model _Mt_ , and 0 otherwise. Dubins airplane path _D_ for 

_Appl. Sci._ **2024** , _14_ , 12065 

13 of 37 

a forward-moving UAV is a continuous path defined by a finite sequence of 28 possible movements for forward-moving UAV _D_ 3 _D_ defined as 



where _L_ is a counterclockwise (left) turn, _R_ is a clockwise (right) turn, _S_ is a straight line, _HL_ is a counterclockwise (left) helix, and _HR_ is a clockwise (right) helix. Note that (9) contains either 3-segment or 4-segment paths. Dubins airplane paths are described in detail in [43]. 

The second component verifies whether the Dubins waypoint **w** _n_<sup>_D_isinsideano-</sup> fly zone (NFZ) region of interest (ROI). As before, this is determined using the `free` ( _·_ ) operator. In this case, however, `free` ( _·_ ) evaluates whether **w**<sup>_D_</sup> _n_<sup>collides with the airspace</sup> NFZ model _Ma_ . The second component of the criterion function is expressed as 



where _Ma_ is the airspace NFZ model. By combining the two aforementioned components, the obstacle avoidance criterion is defined as follows: 



where _s f o_ is a scaling factor. These two operators, `free` ( _·_ ), logically function in the same manner, but their instantiation varies based on the type of the provided model. 

## 4.3.2. Minimal Path Length 

The cost function _cm_ computes the total length of the shortest Dubins paths _D_ for each pair of control waypoints, thereby handling the minimization of the path length. The resulting value is then scaled to ensure consistency with other criterion functions. The cost function is defined as 



where _∥Dn∥_ represents the length of the _n_ -th Dubins path segment within the complete Dubins airplane path _D_ , defined as in Equation (9). _ND_ denotes the total number of Dubins waypoints in _D_ , while _s f m_ is a scaling factor. 

## 4.3.3. Wind Influence 

Simplified heuristic metrics are used in this study to represent the effects of wind, aiming to minimize computational complexity. These metrics account for the UAV’s heading relative to the wind direction and changes in altitude. The following rules are applied: 

- Crosswind is consistently regarded as unfavorable; thus, the UAV should avoid flying at angles that are directly or almost directly across the wind direction. 

- Headwind proves advantageous during rapid altitude changes, especially when the subsequent waypoint is considerably higher yet located nearby in the horizontal plane. 

- While tailwind is generally advantageous for increasing the UAV’s ground speed, it becomes a drawback during altitude changes. 

_Appl. Sci._ **2024** , _14_ , 12065 

14 of 37 

The vertical difference between the positions of the waypoints **w** _n_<sup>_D_and</sup><sup>**w**</sup><sup>_D_</sup> _n_ +1<sup>, situated</sup> along a Dubins path _D_ , is denoted as ∆ _n_<sup>_v_and defined as</sup> 



where _zn_ represents the absolute altitude of the waypoint **w** _n_<sup>_D_within the inertial reference frame</sup> _F_<sup>_i_</sup> . Consequently, ∆ _n_<sup>_h_represents the horizontal separation between consecutive waypoints:</sup> 



Here, _xn_ and _yn_ represent the absolute coordinates of waypoint **w** _n_<sup>_D_in the inertial reference</sup> frame _F_<sup>_i_</sup> , measured along the _x_ and _y_ axes, respectively. 

The wind direction _χwn_ in vehicle reference frame _F_<sup>_v_</sup> and the wind speed _vwn_ are measured at waypoint **w**<sup>_D_</sup> _n_<sup>.The wind direction of 0</sup><sup>_◦_aligns with the positive X-axis, 90</sup><sup>_◦_</sup> with the positive Y-axis, and so forth, using the same reference system as the UAV’s heading. Let ∆<sup>_χ_</sup> _n_<sup>denotetherelativeanglebetweenthelinesegment</sup> **w**<sup>_D_</sup> _n_<sup>**w**</sup><sup>_D_</sup> _n_ +1<sup>andthewind</sup> direction _χwn_ : 



where ∆<sup>_χ_</sup> _n_<sup>,∠</sup> � **w** _n_<sup>_D_</sup> **w** _n_ + 1<sup>_D_�</sup> , and _χwn_ are expressed in the inertial reference frame _F_<sup>_i_</sup> . A normal (Gaussian) distribution is used to model the cost associated with wind effects: 



where _µ_ denotes mean and _σ_ is standard deviation of the Gaussian distribution. For clarity, characteristic wind components are defined individually. Two Gaussian distributions represent crosswind and are centered on either side of the aircraft, specifically at _±_<sup>_<u>π</u>_</sup> 2<sup>.</sup> Consequently, the crosswind model is described as 



where _σ_ =<sup>_<u>π</u>_</sup> 6<sup>was selected empirically, and</sup><sup>_ND_represents the number of waypoints spaced</sup> along the Dubins path _D_ . The cost related to crosswind effects remains constant with respect to UAV behavior. Headwind is modeled using a normal distribution _N_ ( _·_ ) centered at the nose of the UAV, corresponding to an angle of 0<sup>_◦_</sup> . The headwind model is defined as 



where ∆<sup>_v_</sup> _n_<sup>and ∆</sup> _n_<sup>_h_denote the vertical and horizontal distances, respectively, between way-</sup> points **w** _n_<sup>_D_</sup> and **w** _n_ + 1<sup>_D_</sup> . Tailwind, the last component, is modeled as 



Ultimately, wind influence is modeled by heuristic rules defined as 



where _s f w_ denotes a scaling factor. A similar methodology, involving the summation of multiple Gaussian distributions, was utilized by Socha and Dorigo in their ACOR algorithm. However, they applied a weighted sum approach, referred to as a Gaussian kernel [36]. 

_Appl. Sci._ **2024** , _14_ , 12065 

15 of 37 

## 4.3.4. Energy Expenditure 

Energy consumption is estimated following a method akin to that proposed by Andrade [42]. The power demand for a propeller-driven UAV is represented as follows: 



In this model, _m_ represents the aircraft’s mass, _g_ is the gravitational acceleration, and _Fdrag_ corresponds to the drag force. Coefficients _CD_ and _CL_ refer to the aerodynamic drag and lift, respectively, while _ρ_ indicates air density and _S_ stands for the aircraft’s wing area [42,44]. Alternatively, energy requirements can be estimated using an interpolated lookup table derived from experimental data when available. The experiments conducted in this study rely on the latter method. Consequently, the energy expenditure is expressed through the following criterion function: 



Here, _Pctrl_ represents the constant power required by the controller and auxiliary systems, while _f_ ( _·_ ) serves as an approximation function. Variables _z_ ( _t_ ), _θ_ ( _t_ ), and _va_ ( _t_ ) correspond to altitude above ground level (AGL), pitch angle, and airspeed, respectively. The maximum flight duration is denoted by _tmax_ , with _s f e_ acting as a scaling parameter. The reference energy data are stored in **E** , and the estimated flight time is indicated by _t_ . In scenarios where wind effects are neglected and _va_ remains constant, _tmax_ is determined by dividing the total path length by _va_ . 

## 4.3.5. Pollutant Concentration 

The last criterion guides the aircraft toward areas with the highest pollution while optimizing the positioning of the measurement path for pollution sampling. Since the precise shape of the polluted region is not known a priori and only becomes apparent after UAV-based measurements, the measurement area’s shape cannot be optimized directly. Instead, it must be provided externally, for instance, by a human expert. Consequently, the task is simplified to determining the optimal placement of the measurement polygon _△m_ specified as follows: 



In this context, _xi_ and _yi_ represent the horizontal coordinates of consecutive vertices of the polygon, while _z_ is the common vertical coordinate for all vertices. The geometric centroid of _△m_ is denoted by **w**<sup>_m_</sup> . The criterion assigns a cost proportional to the pollutant concentration observed at **w**<sup>_m_</sup> . Mathematically, it can be defined as follows: 



where _s f p_ acts as a scaling factor, _Mm_ denotes the measurement model, and `pollution` ( _·_ ) is an operator returning the pollutant concentration value at **w**<sup>_m_</sup> . The sign of _s f p_ must be selected based on the implementation of _Mm_ to ensure a positive cost function. For instance, if `pollution` ( _·_ ) outputs positive values, _s f p_ should also be positive. 

## _4.4. Evaluation Criteria—Path Quality Metrics_ 

A set of path quality metrics were established to quantitatively evaluate the experimental results. These metrics are tailored to address the challenges associated with global path optimization. 

_Appl. Sci._ **2024** , _14_ , 12065 

16 of 37 

## 4.4.1. Path Length 

The length of a path is closely linked to both energy consumption and overall mission duration. In this study, the path length is calculated as the sum of Euclidean distances between consecutive waypoints **w** of the **W** vector. This metric is evaluated using a formula analogous to the minimal length criterion (12), defined as follows: 



where _Nw_ represents the total number of waypoints in **W** . 

## 4.4.2. Path Smoothness 

Path quality is also assessed based on its smoothness, which has a direct impact on both energy and time efficiency [45]. A smoother trajectory leads to reduced energy consumption and shorter mission durations while also being advantageous for the vehicle’s mechanical integrity [46]. Although smoothness is less critical for UAVs with high maneuverability, such as multicopters, it plays a crucial role for fixed-wing aircraft with more limited maneuvering capabilities. This consideration is particularly important for HALE UAVs given their limited energy reserves. Guill’en Ruiz et al. define the smoothness of a discrete path using the following equation: 



In this equation, _α_ ( _Sgn_ , _Sgn_ +1) and _β_ ( _Sgn_ , _Sgn_ +1) represent the angles between the _n_ -th path segment _Sgn_ and its subsequent segment _Sgn_ +1. The parameter _Nw_ denotes the total number of waypoints considered. Since the study focuses on three-dimensional path planning, the smoothness metric has been adapted for 3D paths. In its 3D formulation, smoothness is ultimately expressed as follows: 



where **w** _n_ denotes _n_ -th waypoint of the waypoint vector **W** , _Nw_ is the number of waypoints in **W** , and ∠ _min_ ( **<u>w</u>** _n_ **<u>w</u>** _n_ +1, **<u>w</u>** _n_ +1 **<u>w</u>** _n_ +2) is the smallest angle between the path segments **<u>w</u>** _n_ **<u>w</u>** _n_ +1 and **<u>w</u>** _n_ +1 **<u>w</u>** _n_ +2, ∠ _min_ ( _·_ ) _∈⟨−π_ , _π⟩_ . Similar to LEN, the SMOO metric can be applied to any path represented as a one-dimensional array of waypoints. However, for paths with densely spaced waypoints, down-sampling must be performed before calculating SMOO. 

## 4.4.3. Number of Waypoints Along the Path 

The metric NPTS denotes the total count of waypoints spaced along a specific path. Under the assumption of a constant sampling resolution, NPTS is determined by both the length and complexity of the path. It is defined as follows: 



where `card` ( _·_ ) denotes the cardinality operator, and **W** refers to the set of waypoints that constitute the path. 

## 4.4.4. Flight Time 

The flight time (FT) represents the total duration, measured in seconds, required to reach the final waypoint that concludes the mission. In this study, it corresponds to the 

_Appl. Sci._ **2024** , _14_ , 12065 

17 of 37 

point where the human operator takes over control of the UAV for landing. Depending on the context, FT may refer to either the planner’s estimated flight time or the simulated flight time. 

## 4.4.5. Computation Time 

Computation time (CT) is defined as the total duration, in seconds, needed to execute a computational task on a system with specific performance capabilities. For instance, CT can represent the time required for path planning or for completing a simulation. It is important to distinguish CT from FT as the former measures the real-world time to compute the simulation, whereas FT corresponds to the simulated time within the virtual environment. 

## 4.4.6. Number of Colliding Waypoints 

This metric records occurrences where the planned or simulated path intersects objects classified as obstacles. It quantifies the number of collisions between waypoints generated by the APP and obstacles, following a principle similar to the obstacle avoidance criterion (11) and provided by 



Here, **w** _n_ represents the _n_ -th waypoint out of _N_ total waypoints in the vector **W** _n_ , which is either generated by the APP or computed during flight simulation. The operator `free` ( _·_ ) is defined as in Equations (8) and (10) depending on whether the terrain model _Mt_ or the airspace model _Ma_ is being evaluated. 

## 4.4.7. Number of Cost Function Evaluations 

Various optimization algorithms, each with distinct computational requirements, are applied by GPP. To compare their performance, CFEs measures the total number of cost function evaluations performed within a single optimization run. Its purpose is to compare algorithm performance. 

## 4.4.8. Path Cost 

The quality of the generated paths can be assessed by comparing their COST, defined as the numerical cost provided by the cost function for the best solution found by each algorithm. 

## 4.4.9. Estimated Energy Expenditure 

The EEE metric represents the total estimated energy consumed by the aircraft while traversing the entire path. It is calculated using the same equation as the energy expenditure criterion (22), with the scaling factor _s fe_ = 1. For simulation data, _va_ may be substituted with _vg_ , which accounts for wind effects. It results in a more accurate energy estimation, so the metric formula is 





The initial tests examine the efficiency of several single-objective optimization algorithm variants utilized for global path planning. This task involves tackling the optimization problem (5) within a highly challenging environment. 

Whenever feasible, the algorithms were applied with their default configurations as outlined in the relevant literature: [32,33] for I-GWO, [47] for PSO, [16,36] for ACOR, and [48] for GA. Certain settings required adjustments. The parameters were determined empirically through trial and error on a test map, refining them until the algorithm reliably converged to an optimal solution. The study utilized the MATLAB implementation of 

_Appl. Sci._ **2024** , _14_ , 12065 

18 of 37 

I-GWO by Mirjalili [33]. A summary of the final algorithm settings is provided in Table 2. Values that deviate from their default settings are highlighted in bold, while unspecified values remain at their default configurations. 

**Table 2.** Optimization algorithms—selected parameters. 

|**Parameter Name**|**Value**|**Description**|
|---|---|---|
|||**I-GWO**|
|Max iterations|**100**|The upper limit on iterations permitted without a stall|
|Max stall iterations|**15**|The highest allowable number of successive iterations without finding an improved solution|
|Search agents|100|Number of wolves, i.e., potential solutions|
|Function tolerance|**1**|The min. cost change required to avoid being classified as a stall|
|||**PSO**|
|Max iterations|**150**|The upper limit on iterations permitted without a stall|
|Max stall iterations|**25**|The highest allowable number of successive iterations without finding an improved solution|
|Swarm size|**400**|The particle count in the swarm|
|Self adj. weight|1.49|The weight of each particle’s best position in velocity adjustment|
|Social adj. weight|1.49|The weight of each neighborhood’s best position in velocity adjustment|
|Min neighbors fraction|**0.5**|The smallest size of the adaptive neighborhood|
|Function tolerance|**1**|The min. cost change required to avoid being classified as a stall|
|||**GA**|
|Max generations|3700|The upper limit on generations permitted without a stall|
|Stall gen limit|**20**|The highest allowable number of successive iterations without finding an improved solution|
|Population size|**1500**|Number of population members|
|Crossover ratio|1.2|How far the child is from the better parent in the crossover function|
|Crossover fraction|0.8|The number of non-elite children produced in the next generation|
|Function tolerance|**1**|The min. cost change required to avoid being classified as a stall|
|||**ACO**R|
|Max iterations|**300**|The upper limit on iterations permitted without a stall|
|Max stall iterations|**15**|The highest allowable number of successive iterations without finding an improved solution|
|Sample size|**300**|The count of solutions evaluated during each iteration|
|Archive size|**50**|Number of the best solutions (ants) from the previous iteration|
|Deviation distance ratio|0.85|How far the new solutions can deviate from their source|
|Intensification factor|0.001|The likelihood of selecting the best solution to generate new solutions during an update<br>i|
|Function tolerance|**1**|The min. cost change required to avoid being classified as a stall|



Non-default algorithm settings are highlighted in bold. 

Following the calibration of each algorithm, a comparative study was carried out to assess their performance. The evaluation involved 10 test cases, with each case being repeated 5 times using various random seeds. The analysis consisted of 200 test cases in total. All test cases utilized the same airspace, terrain, and wind maps to ensure consistency. The initial and target waypoints, along with the positioning of the pollution source, were manually set and differed across the cases. The cost associated with pollution increased in a linear fashion, starting from 0 at the location of maximum pollution. All criteria outlined in Table 1 were active, each assigned an equal weight of 0.2. The intensity of each criterion was empirically adjusted through their scaling factors _s f_ to yield a cost that aligned with intuitive expectations. 

The initial run and the first test case results are illustrated in Figure 3 and summarized in Table 3. Figure 3 displays four global paths as distinct colored lines, with the starting point marked by a red tetrahedron and the goal by a green one. Wind conditions are depicted through a colored vector field, while NFZs are shown as translucent red prisms. A blue sphere highlights the area of maximum pollution concentration. The zigzag measurement path is slightly shifted to the south of the pollution peak, which is a proper behavior resulting from the safety margin. The algorithm tries to place the measurement path as close to the pollution center as possible while respecting the margin applied near obstacles and the map edges. 

_Appl. Sci._ **2024** , _14_ , 12065 

19 of 37 



<!-- Start of picture text -->
Pollution source] [fj 10<br>Wind vectors<br>Obstacle ROI<br>Ce 44 StartGoal waypointwaypoint 9<br>al )) —1-Gwo<br>Yr = 7 ——ACO,|-—=Pso 8<br>-—_ & —GA<br>ze x 6£<br>ES \ ‘) a<br>LBA<br>= 10009 ys =o oops 4 3<br>5000 my 4— ae. UP<br>12000 . =e j = pes 3<br>10000 Non at ai — 2<br>8000 ‘a = <a — 15<br>6000 > = = a : x104 2<br>4000 _—<br>2000 —_—<br>North [m] ooE 0.5 East [m] 1<br><!-- End of picture text -->

**Figure 3.** Paths optimized in a single run by different algorithms (first case). 

In this example, no collisions take place, so all paths are valid. The generated measurement paths are situated near the area of maximum pollution. However, as highlighted in Table 3, the algorithms’ scores vary significantly. The path with the best COST was produced by ACOR. This is confirmed by the LEN, NPTS, and EEE metrics, which classify it as the shortest and most energy-efficient path. Notably, ACOR also achieved the lowest CT, even though I-GWO and PSO had considerably fewer CFEs. ACOR showed quicker convergence than the other algorithms, producing a noticeably short path. As a result, the subsequent cost function evaluations resulted in significant CT savings, even with an increased number of CFEs. 

**Table 3.** Detailed metrics for the 1st test case and 1st run. 

|**Algorithm**|**CT [s]**|**CFEs**|**COST**|**SMOO**|**LEN [m]**|**NPTS**|**EEE [kWh]**|**NCOL**|
|---|---|---|---|---|---|---|---|---|
|I-GWO|189.205|9300|7036.044|0.754|124,789|1251|1.064|0|
|ACOR|109.428|25,850|648.173|0.817|93,424|938|0.600|0|
|PSO|124.214|16,800|3822.815|0.717|237,134|2373|4.258|0|
|GA|258.184|31,500|2607.089|0.726|195,170|1955|2.997|0|



It is important to note that this experiment does not include a simulation phase. As a result, EEE is calculated under the assumption of zero wind speed, similar to the energy expenditure criterion ( _vg_ = _va_ ). To obtain more accurate results, EEE should be computed using simulation data. 

Table 4 presents fundamental statistical summaries of the metrics calculated for the first scenario across all algorithm runs. Figure 4 offers a concise visual overview of the path variability observed in each algorithm across consecutive runs. Please note that, unlike Figure 3, the colored lines represent different runs of the same algorithm rather than different algorithms. 

_Appl. Sci._ **2024** , _14_ , 12065 

20 of 37 



<!-- Start of picture text -->
I-Gwo ACO,<br>_, 15000 _, 15000<br>~ 10000 GP = 10000 ;<br>2 5000 jaa {9 2 5000 fo SS<br><a Za A 2<br>10000 > 2 10000 _- 2<br>5000 — 4 104 5000 \ x104<br>North [m] oo East [m] Pollution source oo East [m]<br>Obstacle ROI<br>4 Start waypoint<br>4 Goal waypoint<br>Ast run<br>2nd run<br>PSO ——3rd run GA<br>4th run<br>5th run<br>_, 15000 _, 15000<br>~ 10000 <n ~ 10000 [TE<br>& 5000 oom ! os 2 5000 i By<br>10000 . f —_ 2 10000 > =eae<br>5000 — 4 104 5000 a 1 104<br>North [m] a) East [m] North [m] © © East [m]<br><!-- End of picture text -->

**Figure 4.** Variability of the optimized paths in multiple runs (1st case). 

The conclusions drawn from the first run (Table 4) generally apply to subsequent runs of the algorithms as well. Paths produced by ACOR consistently exhibit exceptional quality across metrics like LEN, NPTS, SMOO, and EEE. ACOR is outperformed by I-GWO and PSO only in terms of CFEs. However, it maintains the shortest CT, as previously discussed. Furthermore, the algorithm yields the most consistent results, showing the lowest standard deviation across several metrics, including COST, NPTS, LEN, and EEE. 

I-GWO achieves the lowest CFEs, but it produces paths with the highest COST and takes the longest CT to compute them. PSO and the GA produce similar results, while PSO is more efficient (lower CT and CFEs) and the GA demonstrates greater reliability (lower standard deviations across most metrics). 

The 1st test case is thoroughly explained as a representative example. Analogous experiments were performed for the other test cases in order to evaluate the algorithms’ performance. The summarized results can be found in Table 5. 

Interestingly, when examining the medians across all test cases, ACOR continues to lead. Despite its strong performance, ACOR exhibits the highest variability, with the largest standard deviations observed in CT, COST, CFEs, and SMOO. Nevertheless, 75% of the generated paths remain effective and consistent. In terms of repeatability, the GA excels, recording the lowest standard deviation in 4 out of 8 metrics, most notably COST and CFEs. However, its performance falters in other areas, ranking second-to-last in CT, LEN, and EEE, with only I-GWO performing worse in these categories. 

_Appl. Sci._ **2024** , _14_ , 12065 

21 of 37 

**Table 4.** Basic statistical measures for the 1st test case and all 5 runs. 

|||||**I-GWO**|||||
|---|---|---|---|---|---|---|---|---|
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|252.596|12,740|5351.806|132,764|0.754|1331|1.171|0|
|StDev|65.089|4047|2025.959|10,265|0.004|103|0.159|0|
|Min|189.205|9300|1654.473|123,761|0.748|1240|1.000|0|
|Max|366.800|20,100|7036.044|147,152|0.761|1474|1.367|0|
|Median|255.373|11,100|6266.195|124,789|0.754|1251|1.064|0|
|||||**ACO**R|||||
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|98.591|21,350|645.898|93,431|0.805|938|0.600|0|
|StDev|8.851|3823|2.413|14|0.022|0|0.000|0|
|Min|91.010|16,850|641.955|93,422|0.770|937|0.600|0|
|Max|109.428|25,850|648.173|93,458|0.831|938|0.600|0|
|Median|91.678|20,150|646.829|93,424|0.817|938|0.600|0|
|||||**PSO**|||||
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|130.876|18,560|2646.573|189,100|0.742|1893|2.885|0|
|StDev|6.761|1651|1161.778|50,969|0.031|509|1.347|0|
|Min|124.214|16,800|669.976|97,770|0.717|981|0.606|0|
|Max|141.255|21,200|3822.815|237,134|0.801|2373|4.258|0|
|Median|128.627|18,800|2503.187|190,055|0.728|1904|2.655|0|
|||||**GA**|||||
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|227.780|32,070|2228.843|175,115|0.725|1754|2.491|0|
|StDev|35.827|1140|360.917|18,078|0.005|181|0.494|0|
|Min|171.256|31,500|1638.002|147,969|0.721|1483|1.663|0|
|Max|258.184|34,350|2607.089|195,170|0.733|1955|2.997|0|
|Median|251.762|31,500|2180.302|170,733|0.726|1710|2.453|0|



Selecting the optimal algorithm from the metrics provided in Table 5 requires addressing a multi-criteria optimization problem. To tackle this, a point-based optimization method was applied. The median values from Table 5 were evaluated by assigning weighted scores based on their relevance to GPP. The metric with the lowest importance was assigned a weight of 1, followed by progressively higher weights for increasingly significant metrics. The NCOL metric was omitted from the evaluation as no collisions were observed during the experiment. Additionally, EEE showed a strong correlation with both LEN and NPTS (0.990 for each). Consequently, LEN and NPTS were excluded from the optimization process. Since NPTS is calculated by sampling the Dubins path at a constant step size, its correlation with LEN is 1, making these two metrics effectively identical in the information they provide. However, they were retained in the comparison tables to improve clarity and to emphasize both the actual path length and its associated complexity. 

COST is the primary metric due to its strong relationship with several critical mission parameters. Following this, EEE and SMOO were prioritized. EEE reflects the impact of minor altitude changes, while SMOO captures the complexity of horizontal maneuvers. After these, computational performance metrics—CT and CFEs—were evaluated. These were ranked lowest in priority as the GPP functions as a high-level planner without stringent timing constraints. 

To account for the variability in the results, it was decided to include standard deviations in the optimization process. However, since GPP outputs are initially validated through simulation and subsequently reviewed by a human operator, the optimization favored median values instead of standard deviations. The metric importance hierarchy remained unchanged, with weights assigned to standard deviations only after those for the medians had been determined. 

_Appl. Sci._ **2024** , _14_ , 12065 

22 of 37 

**Table 5.** Basic statistical measures for the whole experiment, 50 samples per algorithm. 

|||||**I-GWO**|||||
|---|---|---|---|---|---|---|---|---|
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|239.818|11,804|5332.872|178,701|0.750|1791|2.517|0|
|StDev|95.159|5229|3404.326|67,139|0.025|672|1.792|0|
|Min|84.167|3700|797.913|98,243|0.705|986|0.607|0|
|Max|417.574|20,100|13,921.534|343,875|0.800|3443|7.031|0|
|1st quartile|177.420|8900|3083.056|126,182|0.728|1265|1.138|0|
|Median|232.707|11,100|4695.423|159,921|0.750|1604|1.771|0|
|3rd quartile|307.695|13,900|7036.044|218,643|0.762|2190|3.763|0|
|||||**ACO**R|||||
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|171.881|33,932|6271.053|120,938|0.792|1213|1.121|0|
|StDev|139.482|23,494|17,800.854|52,168|0.035|522|1.205|0|
|Min|47.071|11,150|374.211|75,409|0.717|757|0.286|0|
|Max|719.909|90,050|111,199.651|317,829|0.861|3184|5.364|0|
|1st quartile|75.746|15,950|546.130|90,619|0.763|910|0.429|0|
|<br>Median|118.626|24,200|727.699|101,784|0.792|1023|0.619|0|
|3rd quartile|220.260|45,350|1530.986|129,861|0.817|1301|1.313|0|
|||||**PSO**|||||
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|136.278|21,688|2481.475|119,923|0.783|1203|1.073|0|
|StDev|35.723|4570|6914.403|40,466|0.030|404|1.012|0|
|Min|59.430|10,800|382.175|79,731|0.714|801|0.273|0|
|Max|224.549|32,000|36,092.829|281,648|0.849|2820|4.994|0|
|1st quartile|107.395|18,800|546.170|95,966|0.761|963|0.477|0|
|<br>Median|138.544|21,800|733.795|108,130|0.788|1085|0.629|0|
|3rd quartile|157.436|24,800|1220.731|123,539|0.803|1239|1.313|0|
|||||**GA**|||||
|Metric|CT [s]|CFEs|COST|LEN [m]|SMOO|NPTS|EEE [kWh]|NCOL|
|Mean|201.779|32,669|2095.801|164,967|0.748|1653|2.187|0|
|StDev|30.020|1989|864.810|43,910|0.023|439|1.077|0|
|Min|145.928|31,500|439.135|76,622|0.719|770|0.363|0|
|Max|273.989|38,625|4374.112|272,821|0.828|2733|4.825|0|
|1st quartile|181.028|31,500|1459.975|132,111|0.727|1324|1.353|0|
|<br>Median|199.026|31,500|1991.016|164,131|0.744|1645|2.201|0|
|3rd quartile|217.777|32,925|2607.089|190,135|0.766|1903|2.991|0|



Once the importance hierarchy of the metrics was determined, each algorithm was evaluated by assigning a score to its metrics based on a point system, structured as follows: 

- 3 points are granted for the best mean value of a selected metric, so, depending on the metric, the lowest (LEN, for example) or the highest (SMOO, for example) mean value for each algorithm. 

- the 2nd receives 2 points. 

- the 3rd receives 1 point. 

- the last (worst) result receives 0 points. 

Next, the final quantitative evaluation was achieved by calculating the weighted sum of the metric scores, combining their assigned weights with their respective grades, i.e.: 



where _G_<sup>_f_</sup> represents the overall score in points, _ωn_ corresponds to the weight assigned to the _n_ -th metric, and _Gn_ denotes the score of the _n_ -th metric. The total number of criteria (metrics) is indicated by _N_ . The evaluation results are detailed in Table 6. Based on the specified criteria, ACOR emerges as the most effective algorithm for GPP, with PSO ranking as the second one. The GA achieves the highest scores concerning repeatability, making it the most suitable choice for fully autonomous planning scenarios. 

_Appl. Sci._ **2024** , _14_ , 12065 

23 of 37 

**Table 6.** Multi-criteria point-based evaluation of GPP algorithms. 

||**Metric**|**Weight**||**Gra**<br>|**de**<br>|||**Weight****_×_**<br>|**Grade**<br>||
|---|---|---|---|---|---|---|---|---|---|---|
||||**I-GWO**|**ACO**R|**PSO**|**GA**|**I-GWO**|**ACO**R|**PSO**|**GA**|
||CT|7|0|3|2|1|0|21|14|7|
|**an**|CFEs|6|3|1|2|0|18|6|12|0|
|**edi**|COST|10|0|3|2|1|0|30|20|10|
|**M**|SMOO|8|1|3|2|0|8|24|16|0|
||EEE|9|1|3|2|0|9|27|18|0|
||CT|2|0|1|2|3|0|2|4|6|
|**v**|CFEs|1|1|0|2|3|1|0|2|3|
|**tDe**|COST|5|2|0|1|3|10|0|5|15|
|**S**|SMOO|3|2|0|1|3|6|0|3|9|
||EEE|4|0|1|3|2|0|4|12|8|
|||||**Weighte**|**d sum**||52|114|106|58|
|||||**Maximum**|**points**||165|165|165|165|
|||||**Solution i**|**fitness**||31.52%|69.09%|64.24%|35.15%|



## _4.6. Results of Pollution Sampling with Adaptive Path Planning_ 

The last step of the verification study focused on assessing the performance of the integrated APP. The GPP and LPP were both assessed in two combined missions designed to simulate real-world scenarios where the APP functions as a path planner for a meteorological UAV. 

In the early stages of the APP research, it became evident that the heuristic criterion of wind influence (see Section 4.3.3) had a negligible impact on the quality of the generated paths. At the same time, the energy expenditure criterion (refer to Section 4.3.4), which completely disregarded wind effects, showed promise for enhancement through the integration of wind data. Consequently, the two criteria were merged to leverage their strengths. 

The updated EEE relies on pre-computed energy data as outlined in Equation (22). Instead of relying on _va_ , this method estimates flight time using _vg_ , calculated via the wind triangle and incorporating wind velocity data from the wind map. Despite this improvement, the approach remains heuristic. Wind does not alter the direction of _⃗ vg_ ; its effect is limited to modifying the magnitude of _vg_ , either accelerating or decelerating the UAV, which in turn impacts energy consumption. To avoid infinite energy predictions when _vg_ approaches zero, the value of _vg_ is constrained to a minimum positive number. 

## 4.6.1. Smog Profiling over Zywiec<sup>˙</sup> 

The complex scenario focused on smog monitoring via a zigzag-shaped flight over ˙Zywiec city in Poland. Its severe air quality issues, mountainous landscape, and proximity to an airport present a unique and challenging environment, making it an ideal candidate for testing the APP in planning a low-emission smog profiling mission. 

The map in Figure 5 illustrates the mission plan. The satellite imagery used is sourced from Google Earth. The mission begins and concludes at the nearby Zar Airport (ICAO:<sup>˙</sup> EPZR). Situated on the slopes of Mount Zar in the Little Beskids of southern Poland, the<sup>˙</sup> airport lies just to the north of the city. A no-fly zone (NFZ) is designated above the city to protect urban infrastructure. The UAV’s task is to navigate to the region with the highest anticipated pollution levels and then perform a zigzag-shaped flight within a designated measurement area. During the return flight, an unexpected error occurs, resulting in the loss of communication with the Ground Control Station (GCS) and the current route. Consequently, the UAV must locally calculate an alternative route back to the airport. A comprehensive overview of this mission scenario is provided in Table 7. 

_Appl. Sci._ **2024** , _14_ , 12065 

24 of 37 



**Figure 5.** Measurement mission over Zywiec.<sup>˙</sup> 

**Table 7.** Smog profiling over Zywiec—mission outline.<sup>˙</sup> 

|**Scenario ID**|APPLowEmissionZywiec|
|---|---|
|**Description**|Smog profiling over <sup>˙</sup>Zywiec|
|**Stages**|1.<br>The aircraft begins its mission from the initial waypoint while airborne.<br>2.<br>The aircraft navigates to the area with the highest pollution.<br>3.<br>The aircraft measures pollution along a zigzag path.<br>4.<br>The UAV navigates to the goal waypoint.<br>5.<br>Communication is lost 1800 s after start.<br>6.<br>The path is recalculated locally, then the UAV executes a return-to-home<br>procedure.<br>7.<br>The UAV proceeds seamlessly to the goal waypoint along new path.|
|**Map**|Rectangle area from (49.65000<sup>_◦_</sup>N, 19.13000<sup>_◦_</sup>E) to (49.82000<sup>_◦_</sup>N, 19.28000<sup>_◦_</sup>E),<br>local origin (0, 0, 0) located at (49.68500<sup>_◦_</sup>N, 19.19000<sup>_◦_</sup>E, 0 m AMSL <sup>†</sup>), 12 h<br>wind forecast|
|**Algorithms**|ACOR (GPP), RRT* (LPP)|
|**Mission**<br>**parameters**|Start waypoint =(_−_400,_−_200, 518,_−_<sup>3</sup><br>4<sup>_π_)</sup><br>Goal waypoint =(100, 200, 544, <sup>_π_</sup><br>4 <sup>)</sup><br>Safety margin = 100 m vertically, 200 m horizontally<br>Airspeed = 22 <sup>m</sup><br>s<br>Flight-path angle limits (ascend, descend) =<br>�_−π_<br>90<sup>,</sup> <sup>_π_</sup><br>12<br>�<br>rad<br>Max roll angle (symmetrical) = <sup>_π_</sup><br>30 <sup>rad</sup><br>Safety margin = 100 m|
|**Pollution**<br>**model**|Linear cost growth from 0 at the center with rate = 0.005 m<sup>_−_1</sup><br>Center at (49.68500<sup>_◦_</sup>N, 19.19000<sup>_◦_</sup>E, 348 m AMSL)|
|**Criteria**<br>**of success**|max(CT)_≤_4.55 s (for LPP)<br>FT_≤_2964 s<br>NCOL=0 (GPP and LPP)|



> † The airport is located at 1291 ft (394.5 m) AMSL [49]; 0 m altitude was used to keep the vertical scale relative to sea level. 

_Appl. Sci._ **2024** , _14_ , 12065 

25 of 37 

The mission is deemed successful if it fulfills all success criteria outlined in Table 7. The criterion for the maximum flight time is calculated as 



where _ws_ and _wg_ represent the start and goal waypoint positions, respectively, while _va_ denotes a constant airspeed. The variable _sm_ is a safety multiplier depending on scenario, set empirically. Here, it starts at a base value of 2.0 to account for wind. For each measurement site encountered during the mission, _sm_ increases by 0.5, resulting in _sm_ = 2.5 for this case. The term FT refers to the total simulated flight duration—from the start point to the final destination. Parameters _γmin_ and _γmax_ represent the lowest and highest inertial-referenced flight-path angles, respectively. 

The maximum allowable CT is calculated by dividing the safety margin by the airspeed, rounding to two decimal places. Thus, using values from Table 7, we have max(CT) smaller than 4.55 s. Here, max(CT) refers to the computation time of the longest individual calculation within a given test case. 

To facilitate comparison between the paths planned by the APP with path designed by a human expert (reference path), the scenario outlined in Table 7 was modified by eliminating dynamic re-planning. As a result, the simplified scenario includes only steps 1 through 4. Figure 6 compares two paths: the manually created reference path (top) and the GPP-generated path with the longest FT (bottom). The thin yellow line indicates the theoretical planned route, while the thick red line shows the actual simulated trajectory. Start and goal locations are marked with red and green tetrahedrons, respectively. The area of highest predicted pollutant concentration is highlighted by a blue sphere, while a red prism represents the obstacle volume above Zywiec.<sup>˙</sup> 

The experiment was conducted 30 times, each with a unique seed for the random number generator. The outcomes are presented in Table 8. Metrics such as FT, LEN, SMOO, EEE, and NCOL were derived from the simulation data, while CT, COST, and CFEs were obtained from the GPP output. Given the low simulation time step and high waypoint density, SMOO was computed by sampling every 500th waypoint. The final row (Ref) provides the metrics for the reference path. 

Out of the 30 paths generated, 25 meet the success criteria, achieving a success rate of 83.33%. Every path had NCOL _>_ 0. Paths 4, 5, 10, 22, and 24 breached the FT limit, with the longest recorded FT being 3236.482 s for Path 24. This extended duration was due to an unnecessary control waypoint, which led to a helical ascent (as illustrated in Figure 6). The CT limit was not assessed as the LPP was not utilized in this scenario. 

Path 24 is both the longest (LEN = 71,025 m) and the most energy-demanding (EEE = 93.491 Wh). In contrast, Path 15 stands out as the shortest and most efficient, with an FT of 2135.013 s, a length of 46,868 m, and an energy expenditure of just EEE = 61.633 Wh. Among all paths, Path 25 is the smoothest, boasting an SMOO value of 0.887, while Path 4 is the roughest, with the lowest smoothness score of 0.801. 

Compared to the human expert’s reference path, 19 out of 30 paths (63.33%) show improvements in FT, EEE, and LEN. Furthermore, based on simulation data, 28 paths are smoother than the reference path. The median values for the GPP-generated paths (LEN = 49,005 m, FT = 2233.620 s, EEE = 64.467 Wh, and SMOO = 0.872) also outperform the respective metrics of the reference path. Manually designed paths with a low number of waypoints present significant challenges for the simulated controller to follow accurately. This limitation results in oscillations, especially along the measurement segment of the path, as highlighted in the top right section of Figure 6. 

_Appl. Sci._ **2024** , _14_ , 12065 

26 of 37 



<!-- Start of picture text -->
Reference path given by a human expert<br>* A vin<br>ae<br>='E 30004000<br>= 2000 | 600 12<br>21000 1<br>2 y 2000<br>5000 ; 0 11<br>0 -2000 a<br>-5000 ~4000 g<br>Pollution source : 4 10E<br>ee North {my 200° 6000 East [m] ge<br>TSJobstacle Ro! 2<br>& Start waypoint 98<br>Control waypoints| &<br>Planned path |GPP path (ACOR), 24 run, cost = 2862 3<br>Goal weipoint 8 =<br>— Simulated path —— =<br>. 7<br>}<br>_ S<br>3000 |<br>= 4000 ~<br>Sion21000 -|2 p 40002000 || 3<br>5000 9<br>0 2000 44<br>North-5000[m] -10000 -6000-4000 East [m] =<br><!-- End of picture text -->

**Figure 6.** The path designed by a human expert ( **top** ) and the best path generated by the GPP ( **bottom** ). 

**Table 8.** Metrics calculated for the simplified APPLowEmissionZywiec scenario. 

|**#**|**CT [s]**|**FT [s]**|**CFEs**|**COST**|**LEN [m]**|**SMOO**|**EEE [Wh]**|**NCOL**|
|---|---|---|---|---|---|---|---|---|
|**1**|30.554|2151.837|15,350|3020|47,257|0.868|62.116|0|
|...|...|...|...|...|...|...|...|...|
|**4**|95.526|2993.788|35,750|2742|65,447|0.801|86.473|0|
|**5**|87.318|3021.026|40,850|2844|66,236|0.850|87.191|0|
|...|...|...|...|...|...|...|...|...|
|**10**|34.790|3024.412|17,450|3071|66,391|0.825|87.320|0|
|...|...|...|...|...|...|...|...|...|
|**15**|23.032|2135.013|12,050|3232|46,867|0.883|61.633|0|
|..|..|..|..|..|..|..|..|..|
|.<br>**22**|.<br>44.314|.<br>2982.508|.<br>22,850|.<br>2847|.<br>65,386|.<br>0.855|.<br>86.106|.<br>0|
|**23**|18.425|2135.032|10,250|3233|46,867|0.884|61.633|0|
|**24**|47.061|3236.482|22,850|2862|71,025|0.841|93.491|0|
|**25**|38.915|2202.007|19,550|3023|48,372|0.887|63.551|0|
|...|...|...|...|...|...|...|...|...|
|**30**|39.131|2272.361|20,150|2805|49,857|0.871|65.579|0|
|**Ref**|N/A|2488.966|N/A|N/A|54,596|0.826|71.857|0|



In the subsequent experiment, stages 5 to 7 from Table 7 were included, with 30 independent runs conducted as before. Table 9 presents the results. The CT column uses a plus notation, where each term represents a different segment of the path. For example, the entry 32.446 + 0.171 in the first row indicates that CT for the first segment is 32.446 s, while for the second segment it is 0.171 s. This notation can be applied to any number of segments, with the first term here indicating the GPP-generated path and the second term referring to the path generated by LPP. 

Paths 14 and 21 fail to meet the FT success criterion, with durations of 3789.433 s and 2995.963 s, respectively, making them the longest and least energy-efficient paths. 

_Appl. Sci._ **2024** , _14_ , 12065 

27 of 37 

Interestingly, Path 4, while being the shortest and most energy-efficient, has the highest COST = 3233. This is due to the energy criterion not fully accounting for wind effects, leading to a difference between the optimized EEE and the simulated EEE. This indicates potential for further refinement of the energy criterion to better model wind impact. 

Path 28 has the highest SMOO value, while Path 1 is the least smooth. As expected, SMOO is highly negatively correlated with EEE ( _−_ 0.705), indicating that smoother paths generally consume less energy. FT shows the strongest correlation with EEE (0.999), reflecting a very close positive relationship. The shortest local CT of 0.061 s occurs in the 20th path, while the longest local computation time, 1.030 s, is noted in the 8th path. For global paths, Path 25 has the shortest CT at 17.181 s, while the longest is observed in Path 2. Consequently, no path exceeds the CT threshold. Additionally, all paths remain free of collisions. In total, 28 out of 30 paths fulfill the success criteria, resulting in a 93.33% success rate for this scenario. 

**Table 9.** Metrics calculated for the dynamic APPLowEmissionZywiec scenario. 

|**#**|**CT [s]**|**FT [s]**|**CFEs**|**COST**|**LEN [m]**|**SMOO**|**EEE [Wh]**|**NCOL**|
|---|---|---|---|---|---|---|---|---|
|**1**|32.446 + 0.171|2284.034|13,550|3183|49,678|0.687|67.191|0|
|**2**|80.452 + 0.650|2623.316|34,250|2703|57,491|0.812|75.720|0|
|**3**|21.215 + 0.071|2137.449|11,150|3232|46,923|0.884|61.704|0|
|**4**|19.994 + 0.082|2137.448|10,550|3233|46,923|0.884|61.704|0|
|...|...|...|...|...|...|...|...|...|
|**8**|53.150 + 1.030|2873.110|25,850|2805|62,944|0.814|82.951|0|
|...|...|...|...|...|...|...|...|...|
|**14**|50.291 + 0.332|3789.433|24,650|2703|82,716|0.717|110.512|0|
|...|...|...|...|...|...|...|...|...|
|**20**|38.989 + 0.061|2316.751|17,750|3021|50,843|0.836|66.877|0|
|**21**|28.481 + 0.153|2995.963|13,850|3043|65,578|0.722|86.647|0|
|...|...|...|...|...|...|...|...|...|
|**25**|17.181 + 0.108|2137.571|9050|3232|46,926|0.884|61.708|0|
|...|...|...|...|...|...|...|...|...|
|**28**|20.707 + 0.069|2137.687|11,150|3233|46,928|0.885|61.711|0|
|**29**|24.547 + 0.184|2296.753|12,950|3029|50,458|0.841|66.312|0|
|**30**|21.603 + 0.100|2137.597|12,050|3232|46,926|0.884|61.708|0|



## 4.6.2. Black Carbon Measurement over Kongsvegen 

The second complex use case focuses on assessing black carbon (BC) concentrations over the Kongsvegen glacier in Svalbard, with two mission scenarios evaluated. In the first scenario, the GPP is employed to design a single measurement mission without any re-planning, providing a basis for comparison with a manually created reference path designed by a human expert. The second variant builds on this by introducing a dynamic measurement mission, where re-planning is performed as needed using both the GPP and LPP to respond to changes during the mission. 

Figure 7 shows the mission scenario, using satellite imagery from https://www.bing. com/maps/ (accessed on 11 November 2024). The UAV takes off and lands at Ny-Ålesund Airport (ICAO: ENAS). Its mission is to reach the area over the glacier with the highest expected pollution concentration and then follow a zigzag path within a specified measurement polygon. Having completed initial measurements, the GCS personnel decide to perform measurements in a different location. While the UAV remains airborne, the mission plan is updated accordingly. After finishing the second measurement, the UAV begins its flight back to the airport. Unexpectedly, communication with the GCS is lost, leaving the UAV without access to its planned route. Acting autonomously, it recalculates a new path and successfully completes its return to the airport without any additional problems. 

_Appl. Sci._ **2024** , _14_ , 12065 

28 of 37 



**Figure 7.** Measurement mission over the Kongsvegen glacier. 

Table 10 summarizes the scenario details. The success criteria were calculated in the same manner as before, with estimated FT determined using Equation (32). In the simplified mission variant, _sm_ was set to 2.5, while, for the complete mission, it was raised to 3.0 to account for the additional measurement area. To account for the stronger wind conditions in this scenario, the horizontal safety margin was expanded to 500 m. 

**Table 10.** BC measurement over Kongsvegen—mission outline. 

|**Scenario ID**|APPBlackCarbonKongsvegen|
|---|---|
|**Description**|Measurement of BC over Kongsvegen|
|**Stages**|1.<br>The UAV begins its mission from the initial waypoint while airborne.<br>2.<br>The aircraft navigates to the area with the highest BC pollution.<br>3.<br>The aircraft measures pollution along a zigzag path.<br>4.<br>The global path is updated and the aircraft resumes the mission.<br>5.<br>The UAV finishes the measurements and returns to the airport.<br>6.<br>When communication fails, the UAV autonomously generates a new<br>path to the goal locally.<br>7.<br>The UAV proceeds seamlessly to the goal waypoint.|
|**Map**|Rectangle area from (78.75000<sup>_◦_</sup>N, 11.80000<sup>_◦_</sup>E) to (78.94000<sup>_◦_</sup>N, 13.20000<sup>_◦_</sup>E),<br>local origin (0, 0, 0) at the Ny-Ålesund Airport (78.92778<sup>_◦_</sup>N, 11.87472<sup>_◦_</sup>E, 0 m<br>AMSL), 12h wind forecast|
|**Algorithms**|ACOR (GPP), RRT* (LPP)|
|**Mission**<br>**parameters**|Start waypoint =(3850, 4800, 5300, <sup>_π_</sup><br>4 <sup>)</sup><br>Goal waypoint = (22,750, 6850, 5500,_−_<sup>3</sup><br>4<sup>_π_)</sup><br>Safety margin = 100 m (vertical), 200 m (horizontal)<br>Airspeed = 22 <sup>m</sup><br>s<br>Flight-path angle limits (ascend, descend) =<br>�_−π_<br>90<sup>,</sup> <sup>_π_</sup><br>12<br>�<br>rad<br>Max roll angle (symmetrical) = <sup>_π_</sup><br>30 <sup>rad</sup><br>Safety margin = 100 m vertically, 500 m horizontally|
|**Pollution model**|<sup>Linear cost growth from 0 at the center with rate = 0.005 m</sup><sup>_−_1</sup><br>Initial center at (78.83420<sup>_◦_</sup>N, 12.68260<sup>_◦_</sup>E, 5000 m AMSL)<br>Updated center at (78.83420<sup>_◦_</sup>N, 12.68260<sup>_◦_</sup>E, 5000 m AMSL)|
|**Criteria**<br>**of success**|max(CT)_≤_4.55 s (for LPP)<br>FT_≤_26,348 s (full case), FT_≤_21,125 s (simple case)<br>NCOL=0 (GPP and LPP)|



_Appl. Sci._ **2024** , _14_ , 12065 

29 of 37 

As in the previous scenario, a simple static case was established to facilitate comparison with a human-designed path before attempting the full mission as outlined in Table 10. This reduced version included only steps 1, 2, 3, and 7, focusing solely on executing the initial measurement plan without any additional complications. Figure 8 illustrates the comparison: the top image presents the human-created reference path, while the bottom image displays the best (lowest COST) GPP-generated path. Here, the thin yellow line indicates the planned (theoretical) path, and the thick red line represents the actual simulated path. 

The manually designed path consists of only a few main waypoints, with the exact path between them managed by the simulated onboard low-level controller. As a result, the reference path is not verified for feasibility. In contrast, the path produced by the GPP includes densely spaced waypoints to follow the optimized path’s shape closely and effectively navigate around static obstacles. 



<!-- Start of picture text -->
S~ Reference path given by a human expert i.<br>=et = 10000) 7<br>= # 5000 al<br>_ 2 ° 14<br>os<br>-5000 " os<br>source] -15000 1 70 E<br>[SsiPottation -10000 “ 2 " 2g<br>4 StartWindControl vectorswaypointwaypoints| North [m] 0 East [m] 10873<br>4 GoalPonnedwaypointpath GPP path (ACOR), 6 run, cost = 524 s2<br>Simulated path ss<br>= = 10000.<br>y SS = 5000 : cars 6<br>S= -10000 s 2 “y<br>=| =15000 1 10°<br><!-- End of picture text -->

**Figure 8.** The expert-designed path ( **top** ) and the best path generated by the GPP ( **bottom** ). 

Table 11 provides a summary of detailed metrics. All paths met the success criteria, although each generated path is longer than the reference path. Notably, paths 7, 11, 26, and 27 show EEE increase of over 10%, while Path 25 (compared to the reference path) reduces energy consumption by roughly 5%. CT varies from 19.359 s (Path 20) to 70.899 s (Path 5), with a median of 28.119 s. FT closely tracks EEE (with a correlation coefficient of 0.944), reaching a maximum value of 20,360.692 s for Path 26. 

No generated path resulted in any collisions (NCOL = 0). In contrast, the simulated reference-based path failed to reach the global endpoint, ultimately resulting in a crash (as shown in the top left close-up of Figure 8). However, in a real-world situation, a human operator would likely assume control of the UAV once it came within range, thereby avoiding the crash. Additionally, during helical ascent and descent near the map’s edge, the simulated aircraft was blown off the map due to wind. 

The GPP-generated paths perform similarly to the human-designed reference path. Although these paths are, on average, 12.06% longer and 6.45% less energy-efficient, GPP’s automatic generation of densely sampled waypoints results in paths that are more predictable and feasible. 

To include dynamic re-planning for both global and local paths, the experiment was extended as outlined in Table 10. Following the approach of the simplified scenario, 30 independent runs were performed, each with a unique random seed. Table 12 presents the results of the complete scenario. 

_Appl. Sci._ **2024** , _14_ , 12065 

30 of 37 

**Table 11.** Metrics calculated for the simplified APPBlackCarbonKongsvegen scenario. 

|**#**|**CT [s]**|**FT [s]**|**CFEs**|**COST**|**LEN [m]**|**SMOO**|**EEE [Wh]**|**NCOL**|
|---|---|---|---|---|---|---|---|---|
|**1**|66.197|17,426.153|13,850|525|265,305|0.771|506.069|0|
|...|...|...|...|...|...|...|...|...|
|**5**|70.899|17,424.458|17,450|524|265,283|0.770|506.020|0|
|**6**|24.703|17,427.402|11,750|524|265,320|0.770|506.105|0|
|**7**|32.209|18,842.038|14,750|555|280,815|0.782|550.911|0|
|...|...|...|...|...|...|...|...|...|
|**11**|46.187|18,499.162|18,350|534|282,759|0.773|537.934|0|
|...|...|...|...|...|...|...|...|...|
|**20**|19.359|17,425.978|10,250|525|265,304|0.770|506.062|0|
|..|..|..|..|..|..|..|..|..|
|.<br>**25**|.<br>42.071|.<br>15,676.260|.<br>21,050|.<br>529|.<br>246,465|.<br>0.795|.<br>455.864|.<br>0|
|**26**|43.427|20,360.692|19,250|641|302,490|0.794|598.328|0|
|**27**|58.823|19,622.437|23,450|588|294,537|0.783|572.530|0|
|...|...|...|...|...|...|...|...|...|
|**30**|30.891|17,428.969|12,950|527|265,341|0.770|506.150|0|
|**Ref**|N/A|16,512.259|N/A|N/A|239,218|0.803|481.414|6312|



**Table 12.** Metrics calculated for the dynamic APPBlackCarbonKongsvegen scenario. 

|**#**|**CT [s]**|**FT [s]**|**CFEs**|**COST**|**LEN [m]**|**SMOO**|**EEE [Wh]**|**NCOL**|
|---|---|---|---|---|---|---|---|---|
|**1**|32.9 + 19.2 + 0.2|22,513|16,850 + 10,850|524 + 214|324,064|0.798|653|0|
|...|...|...|...|...|...|...|...|...|
|**19**|22.3 + 29.1 + 0.1|36,065|12,350 + 14,150|526 + 521|443,148|0.836|1042|0|
|...|...|...|...|...|...|...|...|...|
|**23**|31.6 + 17.3 + 0.2|20,729|16,850 + 10,250|566 + 209|304,098|0.814|601|0|
|**24**|32.6 + 16.7 + 0.1|22,576|16,850 + 10,250|782 + 215|324,706|0.801|655|0|
|**25**|25.7 + 24.8 + 0.1|26,401|13,850 + 13,250|527 + 397|367,347|0.825|765|0|
|**26**|42.4 + 34.6 + 0.1|22,693|23,450 + 15,950|525 + 308|324,166|0.800|658|0|
|**27**|43.6 + 21.2 + 0.2|29,201|23,750 + 12,350|523 + 311|387,451|0.812|847|0|
|**28**|47.5 + 16.4 + 0.1|22,514|25,250 + 9650|525 + 214|324,077|0.798|653|0|
|**29**|27.3 + 19.2 + 0.1|29,370|13,850 + 11,150|726 + 233|376,827|0.796|853|0|
|**30**|42.4 + 17.3 + 0.2|22,512|22,850 + 10,250|521 + 214|324,053|0.799|653|0|



Paths 19, 25, 27, and 29 fail to meet the FT success criterion. Among them, Path 19 is the longest and most energy-demanding, with LEN = 443,148 m, EEE = 1042 Wh, and FT = 36,065 s. All paths satisfy the other criteria, including CT and NCOL, resulting in an overall success rate of 86.67% for this experiment. Path 23 stands out as the shortest and most energy-efficient, with LEN = 304,098 m, EEE = 601 Wh, and FT = 20,729 s. It is also the smoothest (SMOO = 0.836). 

## 4.6.3. Final Modifications and Results 

Many APP components, especially the environment model and GPP, have been modified significantly during the study. A working but not final implementation is described in detail in [30]. However, several changes have been introduced during the final stages of the study. 

In the final version of the environment map, pollution modeling was changed from estimated intensity dispersion map to a set of predefined parametric measurement maneuvers. Now, an expert chooses the placement, type, and parameters of the measurement maneuvers to perform, and the GPP generates the optimized path to reach them and fly back. 

_Appl. Sci._ **2024** , _14_ , 12065 

31 of 37 

Additionally, the airspace map was changed to include enforcer zones, which act opposite to obstacles. All waypoints of the path must be placed inside the enforcer zones for the path to be feasible. 

The final version of the GPP computes path segments between multiple measurement sites, i.e., from the end of one measurement path to the beginning of the next one. In the previous release, as in [30], the GPP generated only two segments: (1) from the start waypoint to the start of the measurement path and (2) from the end of the measurement path to the end waypoint. 

Previous implementations of the GPP used densely sampled Dubins airplane paths. This is ineffective in the case of a real non-deterministic environment, especially in the presence of strong variable wind. That is because the controller tries to adhere to the theoretical path as closely as possible. Contrary to that, in some cases, it is better to use a more reactive approach. Reducing sampling density provides more room for the controller to adjust. Thus, it reduces the number of small-scale maneuvers completed against wind. This issue was mentioned in [30]. Therefore, the newest implementation of the GPP favors predefined maneuvers available in ArduPilot to simplify the final path. Path density is also adjusted to the maneuver type, so straight lines are defined only by the farthest waypoints, while curve-like maneuvers have several waypoints. 

Moreover, the GPP has been integrated with ArduPilot Mission Planner [50], which acts as a human–GPP and human–UAV interface. It enables conveniently planning the initial mission plan and to transfer it to GPP, and then to verify the optimized plan and send it to the UAV. 

The first integration test considered simulated pollution profiling over Gliwice Airport (Poland). The UAV must fly from starting point over the airport to the point of the highest predicted pollutant concentration located nearby, perform horizontal zigzag profiling over the area, and fly back to the airport. This is the basic scenario, which will be used for testing the real UAV. In this scenario, wind is uniform on the horizontal plane and vertically defined using manually acquired data from free wind servers. Figure 9 depicts the path optimized by the GPP and loaded into Mission Planner. Blue markers and thin orange lines mark the map boundaries. Green markers are global waypoints, and thick yellow lines with arrows represent the global path returned by GPP. 



**Figure 9.** Optimized path as presented in Mission Planner—initial experiments. 

_Appl. Sci._ **2024** , _14_ , 12065 

32 of 37 

The path verified in simulation was sent to a real small fixed-wing UAV and validated in real-life operating environment. The real path and flight altitude are presented in Figure 10. 



<!-- Start of picture text -->
J \ pr 4 \| ~<br>7 ‘<br>| [ears min:3.27 Mar:129.57 Mean: 92.40]<br>SOa = =e<br><!-- End of picture text -->

**Figure 10.** Real path visualized in Mission Planner. 

The final integration test considered a similar scenario of simulated pollution profiling over Gliwice Airport. The measurement strategy, however, is defined differently, using new parametric maneuver-based convention discussed above. The initial mission configuration in Mission Planner is presented in Figure 11. 



<!-- Start of picture text -->
egies |<br>|\<br>@<br>\if<br>i \<br>fF 2 3<br>J me<br><!-- End of picture text -->

**Figure 11.** Initial mission settings as presented in Mission Planner—final integration experiments. 

Now, map boundary is defined by a more complex polygon. Additionally, the map includes obstacles (red semi-transparent polygons). Red markers with numbers indicate measurement maneuvers. The type and parameters of each maneuver are defined via point metadata. For example, point 18 indicates ascending vertical helix profiling, while points 15, 16, and 17 are the next measurement waypoints that comprise a point-to-point horizontal measurement path. 

_Appl. Sci._ **2024** , _14_ , 12065 

33 of 37 

The final optimized flight path provided by the GPP is shown in Figure 12. Due to Mission Planner’s inability to display a relatively complex 3D path, only the MATLAB results are presented. Thin yellow dots comprise the path planned by GPP. Red and green tetrahedrons mark the start and end waypoints. 



<!-- Start of picture text -->
Global path (PSO), 1st run<br>= Wind vectors 16<br>[=== Obstacle RO! co<br>|S Measurement profiles 14<br>‘4 Start waypoint - |<br>800 Goal waypoint a<br>Planned path 44> 12<br>600) INT ING v<br>e<br>= 400 aetr ESL 10 E8<br>3 EOL ee OI fe 8 3<br>200 z z<br>Le ie |. 6 =<br>(e)<br>4<br>S<br>200 3 - < 400<br>0-200 5 2<br>a -200<br>North [m] -400 -600 -600 -400 East [m] 0<br><!-- End of picture text -->

**Figure 12.** Final simulated path. 

## **5. Discussion** 

The GPP underwent comprehensive testing, beginning with an evaluation of the effects of the individual optimization criteria, followed by a performance comparison across various optimization algorithms. As a result, the criteria successfully adjusted the generated path according to the definitions outlined in Section 4.3. 

The energy estimation criterion considers the impact of wind speed on flight time indirectly but does not account for the path’s shape. Consequently, this criterion loses reliability when the wind speed approaches the UAV’s airspeed. 

The minimal path length and energy expenditure criteria yield similar results, so using both together is unnecessary. However, each has distinct advantages: the energy-based criterion is more precise and is preferable when computation time is not a constraint, while the path length criterion is a better choice when quick calculations are required. 

The precision of the current energy expenditure model is somewhat questionable. While it considers factors like altitude, airspeed, and angle of attack in calculating propeller power, it neglects the effects of other maneuvers, such as turns. This limitation is especially evident during yawing, caused by thrust differences between the twin propellers in a TS configuration. Adopting a more accurate model could substantially alter the GPP’s results; for example, it might prioritize ascending on long, zigzag paths over helices to reduce the energy demands associated with frequent turning. 

Disabling the criterion of pollution intensity enables the APP to be used for planning energy-efficient point-to-point paths, making the algorithm versatile for applications outside its main purpose. 

The analysis of the optimization algorithms revealed ACOR and PSO as strong candidates. ACOR excels in path quality, while PSO achieves high marks for both median values and standard deviations. The ACOR-based GPP generates paths similar to those created by a human expert. In the first use case, many of the GPP-produced paths were marginally shorter, smoother, and more energy-efficient. Conversely, in the second case, the results 

_Appl. Sci._ **2024** , _14_ , 12065 

34 of 37 

were generally acceptable but slightly fell short of the quality of the human-designed path. Interestingly, when the focus of optimization shifts to standard deviations (when they are assigned greater importance than medians), the GA becomes the leading choice. The GA demonstrates greater robustness and produces more stable paths across consecutive runs compared to the other algorithms. The choice regarding the optimal algorithm depends on the specific objective at hand, enabling any of these options to be selected based on the desired outcome. In this research, the GPP is primarily designed to assist the human operator rather than to fully replace them. Paths are validated in simulations and require manual approval before being sent to the UAV. As a result, discarding a small fraction of suboptimal paths is acceptable and is justified by the improvement in path quality. Therefore, ACOR is the preferred algorithm for the GPP as a mission planning tool. However, if the GPP operates autonomously, the GA is the preferred option due to its robustness. PSO, with its versatility, also offers potential for future exploration. In contrast, I-GWO was generally outperformed by the other algorithms across most criteria. 

Dubins airplane paths remain optimal when wind effects are minimal. However, if the wind speed is near the UAV’s airspeed, causing significant path distortion, a wind-adjusted model becomes essential. In windy conditions, the primary cause of suboptimality in APP-generated paths is the divergence between the actual flight path and the expected theoretical path anticipated by the controller. 

By using two-stage path planning and different algorithms for local and global planning, the APP can be fine-tuned to focus on different tasks. It could compute a globally optimal solution, which requires more time, or quickly find a feasible but suboptimal local path. Computing local paths separately also addresses the issue of mostly unpredictable wind gusts, which can invalidate a path that is too strict. 

The APP produces collision-free paths that are optimized to reduce the UAV’s energy usage, achieving quality comparable to human-designed paths. It shows optimal performance for shorter paths with minimal altitude changes and calm wind. However, as the wind speed nears the UAV’s flight speed and the path length grows, the paths generated by the APP may be less effective than those crafted by human planners. This is due to discrepancies in path shape between optimization and simulation, caused by a simplified model of wind’s impact on energy usage. In the optimization phase, wind impacts ground speed _vg_ but does not adjust the UAV’s direction, leaving the path shape unaffected. Adopting wind-enabled Dubins paths, as explored in Mittal et al. [51], could address this issue. Therefore, for longer paths affected by strong winds and large altitude variations, the results are satisfactory, although they do not achieve the quality of those paths designed by humans yet. 

The LPP rapidly computes new kinematically feasible and obstacle-free local paths, which are calculated dynamically and adapt to a changing environment. Nevertheless, due to the random nature of RRT algorithms, they lack reproducibility and are rarely energy-optimal. By increasing the number of iterations, RRT* can approach the optimal solution but at the cost of significantly increased computation time. 

It should be noted that the software evolved during the research, so different tests incorporated varying releases of the APP. For example, the comparison tests used the first release of the APP described in [30], while the HIL tests incorporated its updated version. The final integration experiments shown in Figure 11 used the latest APP. 

While the research focused on Model-in-the-Loop verification, it also included some Hardware-in-the-Loop validation on a small fixed-wing UAV. The next steps will include extending the work to Software-in-the-Loop and Processor-in-the-Loop verifications. Future research will also consider several compound Hardware-in-the-Loop validation tests once the final HALE UAV’s physical model is completed. 

The APP will be further developed to address the Zermelo problem (i.e., incorporating wind) instead of using Dubins paths. To achieve this, a model incorporating wind effects will be implemented. The 2D model by Mittal et al. [51], for example, could be used as a base and subsequently extended to 3D. 

_Appl. Sci._ **2024** , _14_ , 12065 

35 of 37 

Further enhancing the wind model to include vertical air currents would enable the APP to incorporate more advanced techniques of energy-efficient flight, like soaring [52] and pursuing warm air masses. 

For a more reliable assessment of the APP’s performance, it would be beneficial to expand the reference set to include a broader range of mission scenarios and feedback from multiple human experts. This will be a focus of future research. 

This research does not yet include a multi-objective optimization approach. Future work will explore this by comparing the single-objective method with alternative multi-objective optimization methods, such as a multi-objective GA. Moreover, this study lacks a comprehensive comparison to other similar solutions, which will also be addressed in subsequent publications. 

## **6. Conclusions** 

This research focused on adaptive path planning for UAV-based pollution sampling in a restricted environment, inspired by the LEADER project. The UAV model autonomously traversed virtual regions with potential pollution, measuring the pollutant intensity and distribution. This problem served as the basis for establishing the model-based Adaptive Path Planner (APP), which includes both a Global Path Planner (GPP) and a Local Path Planner (LPP). 

Using a series of Model-in-the-Loop simulations, the planner was optimized, calibrated, and validated. The verification study showcased key strengths, such as adaptability, while also identifying certain limitations, including high result variability, particularly in the LPP component. An updated version of the APP was also successfully deployed on a real small fixed-wing UAV and validated via a Hardware-in-the-Loop test. 

Separating the APP into two distinct algorithms enabled precise tuning of each to meet its specific role. The GPP is responsible for planning an optimized global path, while the LPP quickly generates a feasible “good enough” path when needed. This fallback path does not need to be energy-optimal, serving instead as a practical solution within time constraints. 

The APP, including both the GPP and LPP, was successfully validated across two realworld-inspired measurement mission scenarios. The APP algorithms demonstrated success rates varying between 83.33% and 100%, depending on the scenario, generally delivering near-optimal solutions. While some paths were suboptimal, this is not critical since the APP is intended as a guidance tool for human operators for mission planning. The APP system generates energy-efficient, collision-free paths for UAVs, rivaling human-created paths in quality. It excels in scenarios involving short distances, low altitude changes, and minimal wind interference. However, its performance diminishes as wind speeds approach the UAV’s velocity or when path complexity and length increase, occasionally failing to match the efficiency of human planning. Hence, to deploy the APP in a fully autonomous setting, further algorithm enhancements, as outlined in the Section 5, would be necessary. 

**Author Contributions:** Conceptualization, M.K., P.P., and W.P.; methodology, M.K. and P.P.; software, M.K.; validation, M.K.; formal analysis, M.K. and P.P.; investigation, M.K.; resources, P.P. and W.P.; data curation, M.K.; writing—original draft preparation, M.K.; writing—review and editing, P.P. and W.P.; visualization, M.K.; supervision, P.P. and W.P.; project administration, P.P.; funding acquisition, P.P. All authors have read and agreed to the published version of the manuscript. 

**Funding:** The research presented in the paper was conducted and funded by the project NOR/POLNOR/LEPolUAV/0066/2019-00. Most of the research was realized as part of the first author’s PhD thesis within “Simulations in Engineering” (SymIn) project (POWR.03.05.00-00.z098/1700). This publication was funded by statutory funds of the Faculty of Mechanical Engineering, Silesian University of Technology. 

**Institutional Review Board Statement:** Not applicable. 

**Informed Consent Statement:** Not applicable. 

_Appl. Sci._ **2024** , _14_ , 12065 

36 of 37 

**Data Availability Statement:** The original contributions presented in this study are included in the article. Further inquiries can be directed to the corresponding author. 

**Acknowledgments:** Wind forecast data were provided courtesy of Meteomatics AG. 

**Conflicts of Interest:** The authors declare no conflicts of interest. 

## **References** 

1. Dhulkefl, E.J.; Durdu, A.; Terzio˘glu, H. Dijkstra algorithm using UAV path planning. _Konya J. Eng. Sci._ **2020** , _8_ , 92–105. [CrossRef] 2. Yang, L.; Qi, J.; Jizhong, X.; Yong, X. A literature review of UAV 3D path planning. In Proceedings of the 11th World Congress on Intelligent Control and Automation, Shenyang, China, 29 June–4 July 2014; pp. 2376–2381. 

3. Pehlivanoglu, Y.V.; Baysal, O.; Hacioglu, A. Path planning for autonomous UAV via vibrational genetic algorithm. _Aircr. Eng. Aerosp. Technol._ **2007** , _79_ , 352–359. [CrossRef] 

4. Cifaldi, C.; Mascarello, L.N.; Quagliotti, F. Regulations: The European Way. In _Handbook of Unmanned Aerial Vehicles_ ; Valavanis, K.P., Vachtsevanos, G.J., Eds.; Springer International Publishing: Cham, Switzerland, 2018; pp. 1–29. 

5. Zhao, Y.; Zheng, Z.; Liu, Y. Survey on computational-intelligence-based UAV path planning. _Knowl.-Based Syst._ **2018** , _158_ , 54–64. [CrossRef] 

6. Schøler, F.; la Cour-Harbo, A.; Bisgaard, M. Generating Configuration Spaces and Visibility Graphs from a Geometric Workspace for UAV Path Planning. In Proceedings of the AIAA Guidance, Navigation, and Control Conference, Portland, OR, USA, 8–11 August 2011; pp. 8–11. 

7. Garcia, M.; Viguria, A.; Ollero, A. Dynamic Graph-Search Algorithm for Global Path Planning in Presence of Hazardous Weather. _J. Intell. Robot. Syst._ **2013** , _69_ , 285–295. [CrossRef] 

8. Duan, H.; Yu, Y.; Zhang, X.; Shao, S. Three-dimension path planning for UCAV using hybrid meta-heuristic ACO-DE algorithm. _Simul. Model. Pract. Theory_ **2010** , _18_ , 1104–1115. [CrossRef] 

9. Ling, X.; Hao, Y. Effective 3-D Path Planning for UAV in Presence of Threat Netting. In Proceedings of the 2015 Fifth International Conference on Communication Systems and Network Technologies, Gwalior, India, 4–6 April 2015; pp. 1298–1302. 

10. Anderson, R.P.; Milutinovi´c, D. A Stochastic Approach to Dubins Vehicle Tracking Problems. _IEEE Trans. Autom. Control_ **2014** , _59_ , 2801–2806. [CrossRef] 

11. Rahmani, A.; Ding, X.C.; Egerstedt, M. Optimal Motion Primitives for Multi-UAV Convoy Protection. In Proceedings of the 2010 IEEE International Conference on Robotics and Automation, Anchorage, AK, USA, 3–7 May 2010; pp. 4469–4474. 

12. Meng, J.; Kay, S.; Li, A.; Pawar, V.M. UAV Path Planning System Based on 3D Informed RRT* for Dynamic Obstacle Avoidance. In Proceedings of the 2018 IEEE International Conference on Robotics and Biomimetics (ROBIO), Kuala Lumpur, Malaysia, 12–15 December 2018; pp. 1653–1658. 

13. Páez, C.R. _Simulations of High-Altitude Long-Endurance Platforms in Global System Identification_ ; Technical Report; German Aerospace Center (DLR), Robotics and Mechatronics Center: Köln, Germany, 2017; p. 6. 

14. Tørseth, K.; Andrews, E.; Asmi, E.; Eleftheriadis, K.; Fiebig, M.; Herber, A.; Huang, L.; Kylling, A.; Lupi, A.; Massling, A.; et al. _Review of Observation Capacities and Data Availability for Black Carbon in the Arctic Region: EU Action on Black Carbon in the Arctic—Technical Report 1_ ; Arctic Monitoring and Assessment Programme: Tromsø, Norway, 2019; pp. i–iv + 1–35. 

15. Norwegian Research Centre (NORCE). _Optimal Design of a UAV Based Atmospheric Pollution Profiling System_ ; Norwegian Research Centre: Bergen, Norway, 2020. 

16. Gilardoni, S.; Lupi, A.; Mazzola, M.; Cappelletti, D.M.; Moroni, B. Ferrero, L.; Markuszewski, P.; Rozwadowska, A.; Krejci, R.; Zieger, P. et al. _Atmospheric Black Carbon in Svalbard (ABC Svalbard)_ ; SESS Report; SIOS: Longyearbyen, Svalbard, 2019; pp. 200–201. 

17. Skarka, W.; Rodak, B. Aerodynamic Optimization of a UAV. _Procedia Struct. Integr._ **2024** , _54_ , 498–505. [CrossRef] 

18. Mateja, K.; Skarka, W.; Peciak, M.; Niestrój, R.; Gude, M. Energy Autonomy Simulation Model of Solar Powered UAV. _Energies_ **2023** , _16_ , 479. [CrossRef] 

19. Skarka, W.; Mateja, K. Long Endurance and Continuous Flight UAVs—Model-Based Design Approach. In Proceedings of the 2nd International Conference on Unmanned Vehicle Systems (UVS), IEEE, Muscat, Oman, 12–14 February 2024. [CrossRef] 

20. Skarka, W.; Jałowiecki, A. Automation of a Thin-Layer Load-Bearing Structure Design on the Example of High Altitude Long Endurance Unmanned Aerial Vehicle (HALE UAV). _Appl. Sci._ **2021** , _11_ , 2645. [CrossRef] 

21. Five Things We Learned from the World’s Biggest Air Pollution Database. Available online: https://unearthed.greenpeace.org/ 2018/05/02/air-pollution-cities-worst-global-data-world-health-organisation/ (accessed on 11 November 2024). 

22. He, Y.; Hou, T.; Wang, M. A New Method for Unmanned Aerial Vehicle Path Planning in Complex Environments. _Sci. Rep._ **2024** , _14_ , 9257. [CrossRef] 

23. Ghambari, S.; Golabi, M.; Jourdan, L.; Lepagnot, J.; Idoumghar, L. UAV Path Planning Techniques: A Survey. _RAIRO-Oper. Res._ **2024** , _58_ , 2951–2989. [CrossRef] 

24. Wang, H.; Pan, W. Research on UAV Path Planning Algorithms. _IOP Conf. Ser. Earth Environ. Sci._ **2021** , _693_ , 012120. [CrossRef] 

25. Liu, H.; Li, X.; Fan, M.; Wu, G.; Pedrycz, W.; Suganthan, P.N. An Autonomous Path Planning Method for Unmanned Aerial Vehicle Based on a Tangent Intersection and Target Guidance Strategy. _IEEE Trans. Intell. Transp. Syst._ **2024** , _23_ , 3061–3073. [CrossRef] 

_Appl. Sci._ **2024** , _14_ , 12065 

37 of 37 

26. Danancier, K.; Ruvio, D.; Sung, I.; Nielsen, P. Comparison of Path Planning Algorithms for an Unmanned Aerial Vehicle Deployment Under Threats. _IFAC PapersOnLine_ **2019** , _52_ , 1978–1983. [CrossRef] 

27. Reda, M.; Onsy, A.; Haikal, A.Y.; Ghanbari, A. Path Planning Algorithms in the Autonomous Driving System: A Comprehensive Review. _Robot. Auton. Syst._ **2024** , _174_ , 104630. [CrossRef] 

28. Gugan, G.; Haque, A. Path Planning for Autonomous Drones: Challenges and Future Directions. _Drones_ **2023** , _7_ , 169. [CrossRef] 

29. Alvear, O.; Zema, N.R.; Natalizio, E.; Calafate, C.T. Using UAV-Based Systems to Monitor Air Pollution in Areas with Poor Accessibility. _J. Adv. Transp._ **2017** , _2017_ , 8204353. [CrossRef] 

30. Kosior, M. Model-Based Adaptive Path Planning Algorithm for Unmanned Aerial Vehicles. Ph.D. Thesis, Silesian University of Technology, Gliwice, Poland, 2022. Available online: https://delibra.bg.polsl.pl/publication/84223 (accessed on 12 November 2024). 

31. Kochenderfer, M.J.; Wheeler, T.A. _Algorithms for Optimization_ ; The MIT Press: Cambridge, MA, USA, 2019. 

32. Nadimi-Shahraki, M.H.; Taghian, S.; Mirjalili, S. An improved grey wolf optimizer for solving engineering problems. _Expert Syst. Appl._ **2021** , _166_ , 113917. [CrossRef] 

33. Improved Grey Wolf Optimizer (I-GWO). Available online: https://www.mathworks.com/matlabcentral/fileexchange/81253improved-grey-wolf-optimizer-i-gwo/ (accessed on 11 November 2024). 

34. Kennedy, J.; Eberhart, R. Particle swarm optimization. In Proceedings of the ICNN’95—International Conference on Neural Networks, Perth, WA, Australia, 27 November–1 December 1995; pp. 1942–1948. 

35. Holland, J.H. _Adaptation in Natural and Artificial Systems: An Introductory Analysis with Applications to Biology, Control, and Artificial Intelligence_ ; The MIT Press: Cambridge, MA, USA, 1992. 

36. Socha, K.; Dorigo, M. Ant colony optimization for continuous domains. _Eur. J. Oper. Res._ **2008** , _185_ , 1155–1173. [CrossRef] 

37. AMAP. _AMAP Assessment 2015: Black Carbon and Ozone as Arctic Climate Forcers_ ; Arctic Monitoring and Assessment Programme (AMAP): Oslo, Norway, 2015; pp. i–vii + 1–116. 

38. Beard, R.W.; McLain, T.W. _Small Unmanned Aircraft: Theory and Practice_ ; Princeton University Press: Princeton, NJ, USA, 2012. 39. Documentation of Fixedwing in MATLAB Help Center. Available online: https://www.mathworks.com/help/uav/ref/ fixedwing.html (accessed on 11 November 2024). 

40. Park, S.; Deyst, J.; How, J. A New Nonlinear Guidance Logic for Trajectory Tracking. In Proceedings of the AIAA Guidance, Navigation, and Control Conference and Exhibit, Providence, RI, USA, 16–19 August 2014. 

41. Torres, M.; Pelta, D.A.; Verdegay, J.L.; Torres, J.C. Coverage path planning with unmanned aerial vehicles for 3D terrain reconstruction. _Expert Syst. Appl._ **2016** , _55_ , 441–451. [CrossRef] 

42. Andrade, F.A.d.A. Real-Time and Offline Path Planning of Unmanned Aerial Vehicles for Maritime and Coastal Applications. Ph.D. Thesis, Norwegian University of Science and Technology NTNU, Trondheim, Norway, 2019. Available online: http: //hdl.handle.net/11250/2640229 (accessed on 11 November 2024). 

43. Owen, M.; Beard, R.W.; McLain, T. Implementing Dubins Airplane Paths on Fixed-Wing UAVs. In _Handbook of Unmanned Aerial Vehicles_ ; Valavanis, K., Vachtsevanos, G., Eds.; Springer: Dordrecht, The Netherlands, 2015; pp. 1677–1701. [CrossRef] 

44. Anderson, J.D. _Aircraft Performance and Design_ ; WCB/McGraw-Hill: Boston, MA, USA, 1999. 

45. Guillén Ruiz, S.; Calderita, L.V.; Hidalgo-Paniagua, A.; Bandera R.J.P. Measuring Smoothness as a Factor for Efficient and Socially Accepted Robot Motion. _Sensors_ **2020** , _20_ , 6822. [CrossRef] 

46. Ceballos, N.D.M.; Valencia, J.A.; Ospina, N.L. Quantitative Performance Metrics for Mobile Robots Navigation. In _Mobile Robots Navigation_ ; Barrera, A., Ed.; IntechOpen: Rijeka, Croatia, 2010. 

47. Documentation of the Particle Swarm Optimization in MATLAB Help Center. Available online: https://www.mathworks.com/ help/gads/particleswarm.html (accessed on 11 November 2024). 

48. Documentation of the Genetic Algorithm in MATLAB Help Center. Available online: https://www.mathworks.com/help/gads/ genetic-algorithm-options.html (accessed on 11 November 2024). 

49. Lotniska— Zar.<sup>˙</sup> Available online: https://lotniska.dlapilota.pl/zar (accessed on 11 November 2024). (In Polish) 

50. Mission Planner Home. Available online: https://ardupilot.org/planner/ (accessed on 12 November 2024). 

51. Mittal, K.; Song, J.; Gupta, S.; Wettergren, T.A. Rapid path planning for Dubins vehicles under environmental currents. _Robot. Auton. Syst._ **2022** , _134_ , 103646. [CrossRef] 

52. Tabor, S.; Guilliard, I.; Kolobov, A. ArduSoar: An Open-Source Thermalling Controller for Resource-Constrained Autopilots. In Proceedings of the 2018 IEEE/RSJ International Conference on Intelligent Robots and Systems (IROS), Madrid, Spain, 1–5 October 2018; pp. 6255–6262. 

**Disclaimer/Publisher’s Note:** The statements, opinions and data contained in all publications are solely those of the individual author(s) and contributor(s) and not of MDPI and/or the editor(s). MDPI and/or the editor(s) disclaim responsibility for any injury to people or property resulting from any ideas, methods, instructions or products referred to in the content. 

