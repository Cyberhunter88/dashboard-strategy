"use strict";(Array.isArray(self.webpackChunkdashboard_strategy)?self.webpackChunkdashboard_strategy:self.webpackChunkdashboard_strategy=[]).push([[8],{8787(e,t,a){a.r(t),a.d(t,{RoomSectionEditor:()=>r});var o=a(6684);const i=[{name:"area",required:!0,selector:{area:{}}},{name:"show_heading",selector:{boolean:{}}}];function s(e,t,a){const o=e?.localize;return("function"==typeof o?o(t):"")||a}class r extends o.WF{constructor(){super(...arguments),this._config={},this._computeLabel=e=>"area"===e.name?s(this.hass,"ui.components.area-picker.area","Area"):s(this.hass,"ui.panel.lovelace.editor.card.heading.heading","Heading")}setConfig(e){this._config={...e}}_valueChanged(e){e.stopPropagation();const t={...this._config,...e.detail.value};!1!==t.show_heading&&delete t.show_heading,this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){return o.qy`<ha-form
      .hass=${this.hass}
      .data=${{show_heading:!0,...this._config}}
      .schema=${i}
      .computeLabel=${this._computeLabel}
      @value-changed=${this._valueChanged}
    ></ha-form>`}}r.properties={hass:{attribute:!1},_config:{state:!0}},customElements.get("dashboard-strategy-room-section-editor")||customElements.define("dashboard-strategy-room-section-editor",r)},4646(e,t,a){var o=a(6684),i=a(334),s=a(9787),r=a(5609),n=a(3401),c=a(2563),d=a(8627),l=a(9526);const _={hide_unavailable_entities:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_unavailable_entities",values:[!0,!1]},dense_section_placement:{kind:"boolean",defaultValue:!1,labelKey:"editor.dense_section_placement",values:[!0,!1]},show_light_summary:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_light_summary",values:[!0,!1]},show_covers_summary:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_covers_summary",values:[!0,!1]},show_security_summary:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_security_summary",values:[!0,!1]},show_climate_summary:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_climate_summary",values:[!0,!1]},show_battery_summary:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_battery_summary",values:[!0,!1]},show_person_badges:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_person_badges",values:[!0,!1]},show_unavailable_alert_badge:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_unavailable_alert_badge",values:[!0,!1]},show_now_playing_badge:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_now_playing_badge",values:[!0,!1]},show_sun_badge:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_sun_badge",values:[!0,!1]},show_updates_badge:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_updates_badge",values:[!0,!1]},show_house_status:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_house_status",values:[!0,!1]},show_house_status_weather:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_house_status_weather",values:[!0,!1]},show_sun_tiles:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_sun_tiles",values:[!0,!1]},show_alarm_tile:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_alarm_tile",values:[!0,!1]},show_lock_tiles:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_lock_tiles",values:[!0,!1]},show_clock_card:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_clock_card",values:[!0,!1]},show_search_card:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_search_card",values:[!0,!1]},show_security_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_security_view",values:[!0,!1]},group_security_by_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_security_by_areas",values:[!0,!1]},hide_hidden_areas_in_security:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_hidden_areas_in_security",values:[!0,!1]},show_security_activity:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_security_activity",values:[!0,!1]},show_light_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_light_view",values:[!0,!1]},group_lights_by_floors:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_lights_by_floors",values:[!0,!1]},group_lights_by_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_lights_by_areas",values:[!0,!1]},show_covers_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_covers_view",values:[!0,!1]},group_covers_by_floors:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_covers_by_floors",values:[!0,!1]},group_covers_by_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_covers_by_areas",values:[!0,!1]},show_climate_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_climate_view",values:[!0,!1]},nested_light_groups:{kind:"boolean",defaultValue:!1,labelKey:"editor.nested_light_groups",values:[!0,!1]},show_partially_open_covers:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_partially_open_covers",values:[!0,!1]},hide_mobile_app_batteries:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_mobile_app_batteries",values:[!0,!1]},hide_battery_notes_entities:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_battery_notes_entities",values:[!0,!1]},show_battery_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_battery_view",values:[!0,!1]},show_area_in_battery_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_area_in_battery_view",values:[!0,!1]},group_batteries_by_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_batteries_by_areas",values:[!0,!1]},favorites_show_state:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_state",values:[!0,!1]},favorites_hide_last_changed:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_last_changed",values:[!0,!1]},group_by_floors:{kind:"boolean",defaultValue:!1,labelKey:"editor.group_by_floors",values:[!0,!1]},show_switches_on_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_switches_on_areas",values:[!0,!1]},highlight_lit_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.highlight_lit_areas",values:[!0,!1]},show_alerts_on_areas:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_alerts_on_areas",values:[!0,!1]},show_locks_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_locks_in_rooms",values:[!0,!1]},show_automations_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_automations_in_rooms",values:[!0,!1]},show_scripts_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_scripts_in_rooms",values:[!0,!1]},show_vacuums_section_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_vacuums_section_in_rooms",values:[!0,!1]},show_switches_section_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_switches_section_in_rooms",values:[!0,!1]},show_helpers_section_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_helpers_section_in_rooms",values:[!0,!1]},show_sensors_section_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_sensors_section_in_rooms",values:[!0,!1]},show_cover_controls_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_cover_controls_in_rooms",values:[!0,!1]},show_cameras_in_rooms:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_cameras_in_rooms",values:[!0,!1]},camera_live_toggle:{kind:"boolean",defaultValue:!1,labelKey:"editor.camera_live_toggle",values:[!0,!1]},show_energy_in_rooms:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_energy_in_rooms",values:[!0,!1]},show_ups_in_rooms:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_ups_in_rooms",values:[!0,!1]},hide_grouped_climate_members:{kind:"boolean",defaultValue:!0,labelKey:"editor.hide_grouped_climate_members",values:[!0,!1]},show_windows_summary:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_windows_summary",values:[!0,!1]},show_maintenance_tile:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_maintenance_tile",values:[!0,!1]},compact_overview_summaries:{kind:"boolean",defaultValue:!1,labelKey:"editor.compact_overview_summaries",values:[!0,!1]},show_climate_air_quality:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_climate_air_quality",values:[!0,!1]},hide_completed_todos:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_completed_todos",values:[!0,!1]},show_window_contacts_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_window_contacts_in_rooms",values:[!0,!1]},show_climate_activity:{kind:"boolean",defaultValue:!0,labelKey:"editor.show_climate_activity",values:[!0,!1]},extended_tile_controls:{kind:"boolean",defaultValue:!1,labelKey:"editor.extended_tile_controls",values:[!0,!1]},show_door_contacts_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_door_contacts_in_rooms",values:[!0,!1]},show_garage_door_contacts_in_rooms:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_garage_door_contacts_in_rooms",values:[!0,!1]},use_default_area_sort:{kind:"boolean",defaultValue:!1,labelKey:"editor.use_default_area_sort",values:[!0,!1]},room_pins_show_state:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_state",values:[!0,!1]},room_pins_hide_last_changed:{kind:"boolean",defaultValue:!1,labelKey:"editor.hide_last_changed",values:[!0,!1]},overview_max_columns:{kind:"select",defaultValue:3,labelKey:"editor.overview_max_columns",values:[1,2,3,4]},overview_area_card_columns:{kind:"select",defaultValue:"full",labelKey:"editor.overview_area_card_columns",values:["full",6,4]},weather_start_weather_mode:{kind:"select",labelKey:"editor.weather_start_weather_mode",values:["full","compact_hourly"]},weather_start_date_card:{kind:"select",defaultValue:"date",labelKey:"editor.weather_start_date_card",values:["date","button-card","markdown"]},battery_critical_threshold:{kind:"number",defaultValue:20,labelKey:"editor.battery_critical_below",min:0,max:100},battery_low_threshold:{kind:"number",defaultValue:50,labelKey:"editor.battery_low_below",min:0,max:100},camera_renderer:{kind:"select",defaultValue:"native",labelKey:"editor.camera_renderer",values:["native","webrtc"]},camera_pause_when_hidden:{kind:"boolean",defaultValue:!1,labelKey:"editor.camera_pause_when_hidden",values:[!0,!1],dependencies:[{option:"camera_renderer",value:"native"},{option:"camera_live_toggle",value:!0}]},show_cctv_view:{kind:"boolean",defaultValue:!1,labelKey:"editor.show_cctv_view",values:[!0,!1],aliases:d.G.show_cctv_view},show_maintenance_view:{kind:"boolean",labelKey:"editor.show_maintenance_view",values:[!0,!1],aliases:d.G.show_maintenance_view},house_mode_entity:{kind:"entity",labelKey:"editor.house_mode_entity"},alarm_entity:{kind:"entity",labelKey:"editor.alarm_entity"},weather_entity:{kind:"entity",labelKey:"editor.weather_entity"},power_badge_entity:{kind:"entity",labelKey:"editor.power_badge_entity"}};function h(e){return _[e]}function p(e,t,a){return"weather_start_weather_mode"===e?(0,l.Rl)(t):h(e)?.defaultValue??a}var u=a(880);let m,g;function y(){return g??(g=a.e(602).then(()=>a(382)).then(e=>(m=e.default??e,m)).catch(e=>{throw g=void 0,e})),g}function v(){return void 0!==m}function b(){if(!m)throw new Error("js-yaml is not loaded yet; wrap the YAML action in withYaml()");return m}function f(e){m?e():y().then(e,()=>{})}function w(e){return(e instanceof Error?e.message.split("\n")[0]:"Ungültiges YAML")||"Ungültiges YAML"}function k(e,t){if(!e.trim())return{parsed_config:void 0};try{const a=b().load(e);return a&&"object"==typeof a?{parsed_config:a}:{parsed_config:void 0,_yaml_error:t}}catch(e){return{parsed_config:void 0,_yaml_error:w(e)}}}function x(e,t,a){const o=k(t,a);return{...e,yaml:t,parsed_config:o.parsed_config,_yaml_error:o._yaml_error}}var $=a(5374),C=a(2659),S=a(850),A=a(1113),O=a(245),q=a(9829);const K=/^[a-z_]+\.[a-z0-9_]+$/,L=new Set(["entity","entity_id","entities","camera_image","room_pin_entities","quick_action_entities","waste_entities","appliance_entities","status_tile_entities","favorites","light_favorites","additional","hidden","temperature_sensor","humidity_sensor"]);class P{constructor(){this._withYaml=!1}analyze(e){return this._analysis&&e===this._config&&this._withYaml===v()||(this._config=e,this._withYaml=v(),this._analysis=function(e){(0,r.DB)("diagnostics-analysis");const t=[],a=[],o=[],i=new WeakSet,s=e&&"object"==typeof e?e:{},n=new WeakSet,c=(e,a,o)=>{"string"==typeof e&&K.test(e)?t.push({entityId:e,path:a,purpose:o}):Array.isArray(e)&&!n.has(e)&&(n.add(e),e.forEach((e,t)=>c(e,`${a}[${t}]`,o)),n.delete(e))},d=(e,t)=>{a.push({code:e,severity:"info",path:t})},l=(e,t,a=0)=>{if(!(!e||"object"!=typeof e||a>50||i.has(e))){if(i.add(e),Array.isArray(e))e.forEach((e,o)=>l(e,`${t}[${o}]`,a+1));else{const i=e;if("custom:advanced-camera-card"===i.type){const e=i.live;!0===e?.preload&&Array.isArray(e.auto_pause)&&0===e.auto_pause.length&&d("camera_preload",t)}for(const[e,s]of Object.entries(i)){if(e.startsWith("_")||"parsed_config"===e&&"string"==typeof i.yaml)continue;const n=t?`${t}.${e}`:e;if("navigation_path"===e&&"string"==typeof s&&/^[a-z][a-z0-9_-]*$/.test(s)&&o.push({path:n,target:s}),"yaml"===e&&"string"==typeof s){if(!v()){l(i.parsed_config,n,a+1);continue}(0,r.DB)("diagnostics-yaml");try{l(b().load(s),n,a+1)}catch{}}else("entity"===h(e)?.kind||L.has(e)||e.endsWith("_entity")||e.endsWith("_entities")||e.endsWith("_entity_id"))&&c(s,n,"hidden"===e?"exclusion":"display"),l(s,n,a+1)}}i.delete(e)}};l(e,""),(Array.isArray(s.weather_start_layout_items)?s.weather_start_layout_items:[]).forEach((e,t)=>{if(!e||e.yaml||e.parsed_config)return;const a=`weather_start_layout_items[${t}]`;"house_mode"!==e.type||s.house_mode_entity||d("house_mode_unconfigured",a),"custom_card"!==e.type||s.custom_cards?.some(t=>t.id===e.custom_card_id)||d("layout_reference",a),"custom_section"!==e.type||s.custom_sections?.some(t=>t.id===e.custom_section_id)||d("layout_reference",a)});for(const[e,t]of Object.entries(s.areas_options??{}))t?.view_override&&d("room_override",`areas_options.${e}.view_override`);return{references:t,hints:a,links:o,config:s}}(e)),this._analysis}inspect(e,t){return function(e,t){const a=[...e.hints];if(e.links.length){const o=(0,$.V$)(e.config,t);for(const t of e.links)o.has(t.target)||a.push({code:"navigation_target",severity:"warning",path:t.path})}for(const[o,i]of(e.config.weather_start_layout_items??[]).entries())i.yaml||i.parsed_config||("area"===i.type&&i.area_id&&!t.areas[i.area_id]||"floor"===i.type&&i.floor_id&&!t.floors[i.floor_id])&&a.push({code:"layout_reference",severity:"info",path:`weather_start_layout_items[${o}]`});const o=e=>"exclusion"===e.purpose&&!e.path.includes("groups_options.badges"),i=new Set(e.references.filter(o).map(e=>e.entityId));let s;return[...a,...z(e.config,t,i),...(0,q.O)(e.config,t).map(({path:e,entityId:t})=>({code:"option_label_excluded",severity:"warning",path:e,entityId:t})),...e.references.flatMap(a=>{if(o(a)&&(0,S.uo)(t,a.entityId,(a=>{if(a.startsWith("climate.")&&!1!==e.config.hide_grouped_climate_members)return s??(s=(0,S.BC)(t,i))})(a.entityId)))return[{code:"redundant_exclusion",severity:"info",path:a.path,entityId:a.entityId}];const r=t.entities[a.entityId],n=t.states[a.entityId];let c;return r?.disabled_by?c="disabled":n?"unavailable"===n.state?c="unavailable":"unknown"!==n.state||(0,C.bu)(a.entityId)||(c="unknown"):c=r?"no_state":"missing",!c||"exclusion"===a.purpose&&"missing"!==c?[]:[{code:`entity_${c}`,severity:"exclusion"===a.purpose?"info":"missing"===c?"error":"warning",path:a.path,entityId:a.entityId,status:c}]})]}(this.analyze(e),t)}}function z(e,t,a){const o=new Set(e.areas_display?.hidden??[]),i=[];for(const s of Object.values(t.areas??{})){if(o.has(s.area_id))continue;const r=`areas_options.${s.area_id}`;let n;for(const o of["temperature","humidity"]){const c="temperature"===o?s.temperature_entity_id:s.humidity_entity_id;if(!c){n??(n=(0,O.NS)(s.area_id,t,e));const a=(0,A.VE)(o,n,t);a&&i.push({code:"area_sensor_unassigned",severity:"info",path:r,entityId:a});continue}const d=(0,A.po)(t,c);if(d){n??(n=(0,O.NS)(s.area_id,t,e));const a=!!(0,A.yJ)(s,o,t,n);i.push(a?{code:"area_sensor_replaced",severity:"info",path:r,entityId:c}:{code:`area_sensor_${d}`,severity:"warning",path:r,entityId:c})}else(a.has(c)||(0,S.uo)(t,c))&&i.push({code:"area_sensor_override",severity:"info",path:r,entityId:c})}}return i}function V(e,t){const a=e.entities[t]?.entity_category;return"config"===a||"diagnostic"===a}const W=e=>0===Object.keys(e).length;function I(e,t,a){const o=[...e??[]];return a?o.includes(t)?o:[...o,t]:o.filter(e=>e!==t)}function E(e,t,a){const o={...e};return a.length>0?o[t]=a:delete o[t],o}const D=e=>("string"==typeof e?e:"string"==typeof e?.url?e.url:"").trim();function T(e,t,a){const o=a({...e.areas_options?.[t]??{}}),i={...e.areas_options,[t]:o};W(o)&&delete i[t];const s={...e,areas_options:i};return W(i)&&delete s.areas_options,s}function M(e,t,a,o){return T(e,t,e=>{const t=o({...e.groups_options?.[a]??{}}),i={...e.groups_options,[a]:t};W(t)&&delete i[a];const s={...e,groups_options:i};return W(i)&&delete s.groups_options,s})}function j(e,t,a,o){return M(e,t,a,e=>E(e,"hidden",o))}function H(e,t){const a=t({...e.areas_display}),o={...e,areas_display:a};return W(a)&&delete o.areas_display,o}function R(e,t){const a=new Set;for(const o of e){const e=t.states[o];e&&(0,A.g7)(e.attributes?.device_class)&&a.add(o)}return a}function F(e,t){const a=t.areas_options?.[e]?.groups_options?.badges;return{namesVisible:a?.names_visible||[],namesHidden:a?.names_hidden||[]}}function N(e,t,a){const o={};for(const[i,s]of Object.entries(t.areas_options?.[e]?.groups_options??{})){const e=s[a];e&&(o[i]=e)}return o}function Y(e,t){return N(e,t,"hidden")}function B(e,t){return N(e,t,"order")}const U=[{type:"tile",name:"Kachel",icon:"mdi:square-rounded",template:'type: tile\nentity: ""\n'},{type:"entities",name:"Entitätsliste",icon:"mdi:format-list-bulleted",template:'type: entities\nentities:\n  - entity: ""\n'},{type:"glance",name:"Glance",icon:"mdi:eye",template:'type: glance\nentities:\n  - entity: ""\n'},{type:"button",name:"Button",icon:"mdi:gesture-tap-button",template:'type: button\nentity: ""\ntap_action:\n  action: toggle\n'},{type:"markdown",name:"Text / Markdown",icon:"mdi:language-markdown",template:'type: markdown\ncontent: "**Text**"\n'},{type:"heading",name:"Überschrift",icon:"mdi:format-header-1",template:'type: heading\nheading: "Überschrift"\nheading_style: title\nicon: mdi:home\n'},{type:"weather-forecast",name:"Wettervorhersage",icon:"mdi:weather-partly-cloudy",template:'type: weather-forecast\nentity: ""\nshow_current: true\nshow_forecast: true\nforecast_type: daily\n'},{type:"gauge",name:"Messanzeige",icon:"mdi:gauge",template:'type: gauge\nentity: ""\nmin: 0\nmax: 100\n'},{type:"thermostat",name:"Thermostat",icon:"mdi:thermostat",template:'type: thermostat\nentity: ""\n'},{type:"media-control",name:"Mediensteuerung",icon:"mdi:play-circle",template:'type: media-control\nentity: ""\n'},{type:"history-graph",name:"Verlaufsgraph",icon:"mdi:chart-line",template:'type: history-graph\nentities:\n  - entity: ""\nhours_to_show: 24\n'},{type:"statistics-graph",name:"Statistikgraph",icon:"mdi:chart-bar",template:'type: statistics-graph\nentities:\n  - entity: ""\nstat_types:\n  - mean\nchart_type: line\nperiod: 5minute\n'},{type:"picture",name:"Bild",icon:"mdi:image",template:'type: picture\nimage: ""\n'},{type:"picture-entity",name:"Entity-Bild",icon:"mdi:image-outline",template:'type: picture-entity\nentity: ""\n'},{type:"map",name:"Karte",icon:"mdi:map",template:'type: map\nentities:\n  - entity: ""\n'},{type:"todo-list",name:"Aufgabenliste",icon:"mdi:checkbox-marked-circle",template:'type: todo-list\nentity: ""\n'},{type:"logbook",name:"Logbuch",icon:"mdi:history",template:'type: logbook\nentity: ""\nhours_to_show: 24\n'},{type:"alarm-panel",name:"Alarmanlage",icon:"mdi:shield-home",template:'type: alarm-panel\nentity: ""\n'},{type:"energy-distribution",name:"Energieverteilung",icon:"mdi:lightning-bolt",template:"type: energy-distribution\n"},{type:"grid",name:"Raster",icon:"mdi:grid",template:"type: grid\ncards: []\n"}];class G{constructor(e){this.editor=e}get _config(){return this.editor._config}get _hass(){return this.editor._hass}requestUpdate(){this.editor.requestUpdate()}_applyConfig(e){this.editor._applyConfig(e)}_applyYamlConfig(e,t){this.editor._applyYamlConfig(e,t)}}function Q(e){try{const t=b().load(e);return t&&"object"==typeof t&&!Array.isArray(t)?t:null}catch{return null}}function Z(e){return e?.parsed_config&&"object"==typeof e.parsed_config&&!Array.isArray(e.parsed_config)?e.parsed_config:e?.yaml?.trim()?Q(e.yaml):null}class J extends G{constructor(){super(...arguments),this.isOpen=!1,this.step="type",this.search="",this.selectedType="",this.yaml="",this.hasVisualEditor=!1,this.callback=null,this.cardConfig=null,this.close=()=>{this.isOpen=!1,this.callback=null,this.cardConfig=null,this.visualHost?.replaceChildren(),this.requestUpdate()},this.closeOnOverlayClick=e=>{e.target===e.currentTarget&&this.close()},this.backToTypes=()=>{this.step="type",this.visualHost?.replaceChildren(),this.hasVisualEditor=!1,this.requestUpdate()},this.yamlChanged=e=>{this.yaml=e.target.value,this.cardConfig=Q(this.yaml)??this.cardConfig,this.requestUpdate()},this.confirm=()=>{this.cardConfig&&this.callback&&(this.callback(this.cardConfig),this.close())}}get visualHost(){return this.editor.shadowRoot?.querySelector(".card-editor-visual-host")??null}open(e,t){f(()=>{this.callback=e,this.cardConfig=t||null,this.isOpen=!0,this.step=t?"editor":"type",this.search="",this.selectedType="string"==typeof t?.type?t.type:"",this.yaml=t?b().dump(t).trim():"",this.hasVisualEditor=!1,this.requestUpdate()})}setSearch(e){this.search=e,this.requestUpdate()}selectType(e){this.selectedType=e,this.step="editor";const t=U.find(t=>t.type===e)?.template;void 0!==t?(this.yaml=t,this.cardConfig=Q(t)??this.cardConfig):(this.yaml=`type: ${e}\n`,this.cardConfig={type:e}),this.hasVisualEditor=!1,this.requestUpdate()}updateHass(e){const t=this.visualHost?.firstElementChild;t&&(t.hass=e)}mountVisualEditor(){if(!this.isOpen||"editor"!==this.step||this.hasVisualEditor)return;const e=this.visualHost;if(e&&!e.firstChild&&customElements.get("hui-card-element-editor"))try{const t=document.createElement("hui-card-element-editor");t.hass=this._hass,t.value=this.cardConfig||{type:this.selectedType},t.addEventListener("config-changed",e=>{const t=e.detail?.config;t&&"object"==typeof t&&(this.cardConfig=t,this.yaml=b().dump(t).trim(),this.requestUpdate())}),e.appendChild(t),this.hasVisualEditor=!0,this.requestUpdate()}catch{}}}class X extends G{constructor(e,t){super(e),this.picker=t}_getAreaCustomCards(e){return[...this._config.areas_options?.[e]?.custom_cards||[]]}_writeAreaCustomCards(e,t){this._applyConfig(T(this._config,e,e=>(0===t.length?delete e.custom_cards:e.custom_cards=t,e)))}_addAreaCustomCard(e){const t=this._getAreaCustomCards(e);t.push({mode:"yaml",position:"bottom",editor_title:"",yaml:"",parsed_config:void 0}),this._writeAreaCustomCards(e,t)}_removeAreaCustomCard(e,t){const a=this._getAreaCustomCards(e);t<0||t>=a.length||(a.splice(t,1),this._writeAreaCustomCards(e,a))}_updateAreaCustomCardField(e,t,a,o){f(()=>{const i=this._getAreaCustomCards(e);if(!i[t])return;const s={...i[t],[a]:o};"mode"===a&&"tile"!==o&&this._parseAreaCustomCardYamlConfig(s,s.yaml||""),"mode"===a&&"tile"===o&&delete s._yaml_error,i[t]=s,this._writeAreaCustomCards(e,i)})}_parseAreaCustomCardYamlConfig(e,t){if(e.yaml=t,delete e._yaml_error,t.trim())try{const a=b().load(t);if(a&&"object"==typeof a){if("section"===e.mode){if(!(Array.isArray(a)?a:[a]).every(e=>e&&"object"==typeof e&&Array.isArray(e.cards)))return e._yaml_error="Section-YAML muss ein Objekt oder Array mit cards enthalten",void(e.parsed_config=void 0)}e.parsed_config=a}else e._yaml_error="YAML muss ein Objekt oder Array ergeben",e.parsed_config=void 0}catch(t){const a=t instanceof Error?t.message.split("\n")[0]:"Ungültiges YAML";e._yaml_error=a||"Ungültiges YAML",e.parsed_config=void 0}else e.parsed_config=void 0}_updateAreaCustomCardYaml(e,t,a){f(()=>{const o=this._getAreaCustomCards(e);if(!o[t])return;const i={...o[t]};this._parseAreaCustomCardYamlConfig(i,a),o[t]=i,this._writeAreaCustomCards(e,o)})}_openCardPickerForAreaCustomCard(e){this.picker.open(t=>{const a=b().dump(t).trim(),o=this._getAreaCustomCards(e);o.push({mode:"yaml",position:"bottom",editor_title:"",yaml:a,parsed_config:t}),this._writeAreaCustomCards(e,o)})}_openCardEditorForAreaCustomCard(e,t){f(()=>{const a=(o=this._getAreaCustomCards(e)[t])?"tile"===(o.mode||"yaml")&&o.entity?{type:"tile",entity:o.entity}:Z(o):null;var o;a&&this.picker.open(a=>{const o=this._getAreaCustomCards(e);if(!o[t])return;const i={...o[t],mode:"yaml",yaml:b().dump(a).trim(),parsed_config:a};delete i._yaml_error,o[t]=i,this._writeAreaCustomCards(e,o)},a)})}}class ee extends G{constructor(e,t,a){super(e),this.customViewsHost=t,this.picker=a}_updateCustomCardField(e,t,a){const o=[...this._config.custom_cards||[]];if(!o[e])return;o[e]={...o[e],[t]:a};const i={...this._config,custom_cards:o};this._applyConfig(i)}_updateCustomCardYaml(e,t){f(()=>{const a=[...this._config.custom_cards||[]];a[e]&&(a[e]=x(a[e],t,"YAML muss ein Objekt oder Array ergeben"),this._applyYamlConfig({...this._config,custom_cards:a},a[e]._yaml_error))})}_openCardEditorForCustomCard(e){f(()=>{const t=this._config.custom_cards?.[e],a=Z(t);a&&this.picker.open(t=>{this._updateCustomCardYaml(e,b().dump(t).trim())},a)})}_updateCustomSectionField(e,t,a){const o=[...this._config.custom_sections||[]];if(!o[e])return;o[e]={...o[e],[t]:a};const i={...this._config,custom_sections:o};this._applyConfig(i)}_removeCardFromSection(e,t){const a=[...this._config.custom_sections||[]];if(!a[e])return;const o={...a[e]},i=[...o.cards||[]];i.splice(t,1),o.cards=i,a[e]=o;const s={...this._config,custom_sections:a};this._applyConfig(s)}_updateSectionCardField(e,t,a,o){const i=[...this._config.custom_sections||[]];if(!i[e])return;const s={...i[e]},r=[...s.cards||[]];if(!r[t])return;r[t]={...r[t],[a]:o},s.cards=r,i[e]=s;const n={...this._config,custom_sections:i};this._applyConfig(n)}_updateSectionCardYaml(e,t,a){f(()=>{const o=[...this._config.custom_sections||[]];if(!o[e])return;const i=[...o[e].cards||[]];i[t]&&(i[t]=x(i[t],a,"YAML muss ein Objekt oder Array ergeben"),o[e]={...o[e],cards:i},this._applyYamlConfig({...this._config,custom_sections:o},i[t]._yaml_error))})}_openCardPickerForSection(e){this.picker.open(t=>{const a=b().dump(t).trim(),o=[...this._config.custom_sections||[]];if(!o[e])return;const i={...o[e]};i.cards=[...i.cards||[],{editor_title:"",yaml:a,parsed_config:t}],o[e]=i;const s={...this._config,custom_sections:o};this._applyConfig(s)})}_openCardEditorForSectionCard(e,t){f(()=>{const a=this._config.custom_sections?.[e]?.cards?.[t],o=Z(a);o&&this.picker.open(a=>{this._updateSectionCardYaml(e,t,b().dump(a).trim())},o)})}_addCustomBadge(){const e=[...this._config.custom_badges||[]];e.push({yaml:"",parsed_config:void 0});const t={...this._config,custom_badges:e};this._applyConfig(t)}_removeCustomBadge(e){const t=[...this._config.custom_badges||[]];t.splice(e,1);const a={...this._config};0===t.length?delete a.custom_badges:a.custom_badges=t,this._applyConfig(a)}_updateCustomBadgeYaml(e,t){f(()=>{const a=[...this._config.custom_badges||[]];a[e]&&(a[e]=x(a[e],t,"YAML muss ein Objekt ergeben"),this._applyConfig({...this._config,custom_badges:a}))})}}class te extends G{constructor(){super(...arguments),this._refDashboards=null,this._refDashboardsLoading=!1,this._addCustomView=()=>{const e=[...this._config.custom_views||[]];e.push({title:(0,n.kg)("editor.new_view"),path:`custom-view-${e.length+1}`,icon:"mdi:card-text-outline",yaml:"",parsed_config:void 0});const t={...this._config,custom_views:e};this._applyConfig(t)},this._addCustomRefView=()=>{const e=[...this._config.custom_views||[]];e.push({title:"",path:"",icon:"",ref_dashboard:"",ref_view:""});const t={...this._config,custom_views:e};this._applyConfig(t),this._loadRefDashboards()}}_getSortedAreas(){return this.editor._getSortedAreas()}async _loadRefDashboards(){if(this._refDashboardsLoading||!this._hass)return;this._refDashboardsLoading=!0;const e=[];try{const t=await this._hass.callWS({type:"lovelace/dashboards/list"}),a=[{url_path:"lovelace",title:(0,n.kg)("editor.ref_default_dashboard")},...t.filter(e=>e.url_path&&"lovelace"!==e.url_path)];await Promise.all(a.map(async t=>{try{const a=await this._hass.callWS({type:"lovelace/config",url_path:"lovelace"===t.url_path?null:t.url_path});if(a.strategy)return;const o=(a.views||[]).map((e,t)=>({path:"string"==typeof e.path?e.path:void 0,title:"string"==typeof e.title?e.title:void 0,icon:"string"==typeof e.icon?e.icon:void 0,index:t}));o.length&&e.push({...t,views:o})}catch{}}))}catch{}e.sort((e,t)=>e.title.localeCompare(t.title)),this._refDashboards=e,this._refDashboardsLoading=!1,this.requestUpdate()}_refDashboardChanged(e,t){const a=[...this._config.custom_views||[]];if(!a[e])return;a[e]={...a[e],ref_dashboard:t,ref_view:""};const o={...this._config,custom_views:a};this._applyConfig(o)}_refViewChanged(e,t){const a=[...this._config.custom_views||[]],o=a[e];if(!o)return;const i=this._refDashboards?.find(e=>e.url_path===o.ref_dashboard),s=i?.views.find(e=>(e.path??String(e.index))===t),r={...o,ref_view:t};r.title||(r.title=s?.title||(0,n.kg)("editor.new_view")),r.icon||(r.icon=s?.icon||"mdi:link-variant"),r.path||(r.path=this._uniqueCustomViewPath(s?.path||`custom-view-${e+1}`,e)),a[e]=r;const c={...this._config,custom_views:a};this._applyConfig(c)}_uniqueCustomViewPath(e,t){const a=new Set(["home","lights","covers","security","batteries","climate","maintenance","cctv",...Object.keys(this._hass?.areas||{}),...(this._config.custom_views||[]).filter((e,a)=>a!==t).map(e=>e.path).filter(e=>!!e)]);if(!a.has(e))return e;let o=1,i=`${e}-ref`;for(;a.has(i);)i=`${e}-ref${++o}`;return i}_removeCustomView(e){const t=[...this._config.custom_views||[]];t.splice(e,1);const a={...this._config};0===t.length?delete a.custom_views:a.custom_views=t,this._applyConfig(a)}_updateCustomViewField(e,t,a){const o=[...this._config.custom_views||[]];if(!o[e])return;o[e]={...o[e],[t]:a};const i={...this._config,custom_views:o};this._applyConfig(i)}_updateCustomViewAfterView(e,t){const a=[...this._config.custom_views||[]],o=a[e];if(!o)return;const i={...o};t?i.after_view=t:delete i.after_view,a[e]=i;const s={...this._config,custom_views:a};this._applyConfig(s)}_updateCustomViewYaml(e,t){f(()=>{const a=[...this._config.custom_views||[]];a[e]&&(a[e]=x(a[e],t,"YAML muss ein Objekt ergeben"),this._applyConfig({...this._config,custom_views:a}))})}}var ae=a(6217);function oe(e,t,a,o){const i=(0,O.NS)(e,t,a),s=(0,O.Rl)(i,t),r=function(e,t){return t.areas_options?.[e]?.groups_options?.badges?.additional||[]}(e,a);return{groupedEntities:o??(0,O.vZ)(i,t,(0,O.H2)(i,t),{includeCameras:!1}),hiddenEntities:Y(e,a),entityOrders:B(e,a),badgeCandidates:s,additionalBadges:r,availableEntities:(0,O.OT)(i,t,[...s,...r]),defaultShowNames:R(s,t),...F(e,a)}}function ie(e,t){const a=new Set(e.map(e=>e.area_id)),o=[...new Set(t.filter(e=>a.has(e)))],i=new Set(o),s=e.filter(e=>!i.has(e.area_id)).sort((e,t)=>e.name.localeCompare(t.name)).map(e=>e.area_id);return[...o,...s]}function se(e,t,a,o){const i=e.findIndex(e=>t(e)===a),s=e.findIndex(e=>t(e)===o);if(-1===i||-1===s||i===s)return null;const r=[...e],[n]=r.splice(i,1);return r.splice(s,0,n),r}function re(e){let t=null;return{onDragStart:a=>{const o=a.target,i=o.closest(".drag-handle")?o.closest(e.itemSelector):null;i?(i.classList.add("dragging"),a.dataTransfer&&(a.dataTransfer.effectAllowed="move",a.dataTransfer.setData("text/plain",e.keyOf(i)||"")),t=i):a.preventDefault()},onDragEnd:a=>{a.target.closest(e.itemSelector)?.classList.remove("dragging"),e.clearScope()?.querySelectorAll(e.itemSelector).forEach(e=>e.classList.remove("drag-over")),t=null},onDragOver:e=>{e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect="move");const a=e.currentTarget;a!==t&&a.classList.add("drag-over")},onDragLeave:e=>{e.currentTarget.classList.remove("drag-over")},onDrop:a=>{a.stopPropagation(),a.preventDefault();const o=a.currentTarget;if(o.classList.remove("drag-over"),!t||t===o)return;const i=e.keyOf(t),s=e.keyOf(o);i&&s&&e.onReorder(i,s,o)}}}class ne extends G{constructor(e,t,a,o){super(e),this.cards=t,this.onAreasChanged=a,this.openLocation=o,this._expandedAreas=new Set,this._expandedGroups=new Map,this._areaEntitiesCache=new Map,this.areaDragSort=re({itemSelector:".area-item",keyOf:e=>e.dataset.areaId,clearScope:()=>this.editor.shadowRoot?.querySelector("#area-list"),onReorder:(e,t)=>{const a=se(this._getAreaOrder(),e=>e,e,t);a&&this._updateAreaOrder(a)}}),this.stackDragSort=re({itemSelector:".section-order-item",keyOf:e=>e.dataset.stackKey,clearScope:()=>this.editor.shadowRoot,onReorder:(e,t,a)=>{const o=a.dataset.areaId;if(!o)return;const i=se(this._getStacksOrder(o),e=>e,e,t);i&&this._updateStacksOrder(o,i)}})}_loadAreaEntities(e){this._hass&&(this._areaEntitiesCache.set(e,oe(e,this._hass,this._config)),this.requestUpdate())}_refreshAreaCache(e){const t=this._areaEntitiesCache.get(e);this._hass&&t&&this._areaEntitiesCache.set(e,oe(e,this._hass,this._config,t.groupedEntities))}reloadExpanded(){this._areaEntitiesCache.clear();for(const e of this._expandedAreas)this._loadAreaEntities(e)}expandArea(e){this._expandedAreas=new Set([...this._expandedAreas,e]),this._areaEntitiesCache.has(e)||this._loadAreaEntities(e)}_areaVisibilityChanged(e,t){this._hass&&(t||(this._expandedAreas.delete(e),this._expandedGroups.delete(e),this._areaEntitiesCache.delete(e)),this.onAreasChanged(),this._applyConfig(function(e,t,a){return H(e,e=>E(e,"hidden",I(e.hidden,t,!a)))}(this._config,e,t)))}_areaNavPinChanged(e,t){this._applyConfig(function(e,t,a){return H(e,e=>E(e,"nav_items",I(e.nav_items,t,a)))}(this._config,e,t))}_globalAreaDisplayTypeChanged(e){const t=function(e,t){const a={...e};return"compact"===t?delete a.area_display_type:a.area_display_type=t,a}(this._config,e);this._applyConfig(t)}_areaDisplayTypeOverrideChanged(e,t){const a=function(e,t,a){const o={...Reflect.get(e.areas_options??{},t)??{}};a?o.display_type=a:delete o.display_type;const i={...e.areas_options};Reflect.set(i,t,o),0===Object.keys(o).length&&Reflect.deleteProperty(i,t);const s={...e};return 0===Object.keys(i).length?delete s.areas_options:s.areas_options=i,s}(this._config,e,t||void 0);this._applyConfig(a)}_toggleAreaExpand(e,t){e.stopPropagation();const a=new Set(this._expandedAreas);if(a.has(t)){a.delete(t);const e=new Map(this._expandedGroups);e.delete(t),this._expandedGroups=e}else a.add(t),this._areaEntitiesCache.has(t)||this._loadAreaEntities(t);this._expandedAreas=a,this.requestUpdate()}_toggleGroupExpand(e,t){const a=new Map(this._expandedGroups),o=new Set(a.get(e)||[]);o.has(t)?o.delete(t):o.add(t),o.size>0?a.set(e,o):a.delete(e),this._expandedGroups=a,this.requestUpdate()}_groupVisibilityChanged(e,t,a,o){this._hass&&(this._applyConfig(function(e,t,a,o,i){const s=e.areas_options?.[t]?.groups_options?.[a]?.hidden??[];return j(e,t,a,i?s.filter(e=>!o.includes(e)):[...new Set([...s,...o])])}(this._config,e,t,o,a)),this._refreshAreaCache(e))}_entityVisibilityChanged(e,t,a,o){this._hass&&("badges_additional"!==t?"badges_show_name"!==t?(this._applyConfig(function(e,t,a,o,i){const s=e.areas_options?.[t]?.groups_options?.[a]?.hidden;return j(e,t,a,I(s,o,!i))}(this._config,e,t,a,o)),this._refreshAreaCache(e)):this._badgeShowNameChanged(e,a,o):this._badgeAdditionalChanged(e,a,o))}_badgeAdditionalChanged(e,t,a){this._config&&(this._applyConfig(function(e,t,a,o){return M(e,t,"badges",e=>E(e,"additional",I(e.additional,a,o)))}(this._config,e,t,a)),this._refreshAreaCache(e))}_badgeShowNameChanged(e,t,a){if(!this._config||!this._hass)return;const o=this._hass.states[t]?.attributes?.device_class;this._applyConfig(function(e,t,a,o,i){return M(e,t,"badges",e=>{const t=o!==i,s=I(e.names_visible,a,t&&o),r=I(e.names_hidden,a,t&&!o);return E(E(e,"names_visible",s),"names_hidden",r)})}(this._config,e,t,a,(0,A.g7)(o))),this._refreshAreaCache(e)}_addBadgeFromPicker(e,t){e.stopPropagation();const a=this.editor.shadowRoot.querySelector(`.badge-entity-picker[data-area-id="${t}"]`);if(!a||!a.value)return;const o=a.value;this._badgeAdditionalChanged(t,o,!0),a.value=""}_getStacksOrder(e){return(0,c.WZ)(this._config.areas_options?.[e]?.stacks_order)}_updateStacksOrder(e,t){const a=t.join("|")===ae.x.join("|");this._applyConfig(T(this._config,e,e=>(a?delete e.stacks_order:e.stacks_order=t,e)))}_getAreaOrder(){return this._hass?ie(Object.values(this._hass.areas||{}),this.editor._getNormalizedAreasDisplay()?.order??[]):[]}_updateAreaOrder(e){var t,a;this.onAreasChanged(),this._applyConfig((t=this._config,a=e,{...t,areas_display:{...t.areas_display,order:a}}))}}var ce=a(877);const de=[{key:"start",icon:"mdi:home-outline",panels:["header","summaries","overviewSections","favorites","sectionOrder"]},{key:"rooms",icon:"mdi:floor-plan",panels:["areas","areaCards","areaOptions","roomPins"]},{key:"pages",icon:"mdi:tab",panels:["navigation","lightsPage","coversPage","securityPage","climatePage","batteryPage"]},{key:"general",icon:"mdi:cog-outline",panels:["design","visibility","customContent","diagnostics"]}],le={header:"mdi:home-account",summaries:"mdi:counter",overviewSections:"mdi:view-grid-outline",favorites:"mdi:star-outline",sectionOrder:"mdi:sort",areas:"mdi:home-edit-outline",areaCards:"mdi:card-outline",areaOptions:"mdi:door-open",roomPins:"mdi:pin-outline",navigation:"mdi:tab",lightsPage:"mdi:lightbulb-group-outline",coversPage:"mdi:window-shutter",securityPage:"mdi:shield-home-outline",climatePage:"mdi:thermometer",batteryPage:"mdi:battery-heart-outline",design:"mdi:palette-outline",visibility:"mdi:eye-outline",customContent:"mdi:view-grid-plus-outline",diagnostics:"mdi:clipboard-check-outline"};function _e(e){return{key:e,icon:le[e],label:(0,n.kg)(`editor.panel_${e}`),description:(0,n.kg)(`editor.panel_desc_${e}`)}}const he=new Map(Object.entries({alerts:{icon:"mdi:bell-alert-outline",labelKey:"weather_start_blocks.alerts"},clock:{icon:"mdi:clock-outline",labelKey:"weather_start_blocks.clock"},date:{icon:"mdi:calendar-today",labelKey:"weather_start_blocks.date"},summaries:{icon:"mdi:view-dashboard-outline",labelKey:"weather_start_blocks.summaries"},favorites:{icon:"mdi:star",labelKey:"weather_start_blocks.favorites"},light_favorites:{icon:"mdi:lightbulb-outline",labelKey:"weather_start_blocks.light_favorites"},alarm:{icon:"mdi:shield-home",labelKey:"weather_start_blocks.alarm"},house_mode:{icon:"mdi:home-switch-outline",labelKey:"weather_start_blocks.house_mode"},search:{icon:"mdi:magnify",labelKey:"weather_start_blocks.search"},overview:{icon:"mdi:overscan",labelKey:"weather_start_blocks.overview"},weather_current:{icon:"mdi:weather-partly-cloudy",labelKey:"weather_start_blocks.weather_current"},weather_hourly:{icon:"mdi:clock-time-four-outline",labelKey:"weather_start_blocks.weather_hourly"},weather_daily:{icon:"mdi:calendar-week",labelKey:"weather_start_blocks.weather_daily"},weather_details:{icon:"mdi:gauge",labelKey:"weather_start_blocks.weather_details"},energy:{icon:"mdi:lightning-bolt",labelKey:"weather_start_blocks.energy"},plants:{icon:"mdi:flower",labelKey:"weather_start_blocks.plants"},agenda:{icon:"mdi:calendar",labelKey:"weather_start_blocks.agenda"},todos:{icon:"mdi:check-circle-outline",labelKey:"weather_start_blocks.todos"},persons:{icon:"mdi:account-group",labelKey:"weather_start_blocks.persons"},vacuums:{icon:"mdi:robot-vacuum",labelKey:"weather_start_blocks.vacuums"},maintenance:{icon:"mdi:wrench-clock",labelKey:"weather_start_blocks.maintenance"},quick_actions:{icon:"mdi:gesture-tap-button",labelKey:"weather_start_blocks.quick_actions"},media:{icon:"mdi:play-circle-outline",labelKey:"weather_start_blocks.media"},timers:{icon:"mdi:timer-outline",labelKey:"weather_start_blocks.timers"},activity:{icon:"mdi:history",labelKey:"weather_start_blocks.activity"},waste:{icon:"mdi:trash-can-outline",labelKey:"weather_start_blocks.waste"},areas:{icon:"mdi:floor-plan",labelKey:"weather_start_blocks.areas"},custom_cards:{icon:"mdi:cards",labelKey:"weather_start_blocks.custom_cards"},custom_sections:{icon:"mdi:view-grid-plus-outline",labelKey:"weather_start_blocks.custom_sections"}}));function pe(e,t){return e.id||`legacy-custom-card-${t}`}function ue(e,t){return e.id||`legacy-custom-section-${t}`}function me(e,t){return e?.editor_title||e?.title||t}function ge(e){return{id:`floor-${e.floor_id||"none"}`,type:"floor",floor_id:e.floor_id,title:e.name}}function ye(e,t=0){if(!e||"object"!=typeof e)return 0;if(Array.isArray(e))return e.reduce((e,a)=>e+ye(a,t),0);const a=e;return(t>0&&"grid"===a.type&&"number"==typeof a.columns?1:0)+Object.values(a).reduce((e,a)=>e+ye(a,t+1),0)}function ve(e){return`${e}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`}function be(e){const t={...e};return delete t.yaml,delete t.parsed_config,delete t._yaml_error,t}class fe extends G{constructor(e,t,a){super(e),this.content=t,this.picker=a,this._expandedWeatherBlocks=new Set,this._weatherStartAreaOptionsCache=null,this._weatherStartFloorOptionsCache=null,this._openCardPickerForWeatherStartCard=()=>{this.picker.open(e=>{const t=ve("card"),a=b().dump(e).trim(),o=[...this._config.custom_cards||[],{id:t,editor_title:"",yaml:a,parsed_config:e}],i=[...this._getWeatherStartLayoutItems(),{id:`custom-card-${t}`,type:"custom_card",custom_card_id:t}],s={...this._config,custom_cards:o,weather_start_layout_items:i};this._applyConfig(s),this._expandBlock(`custom-card-${t}`)})},this.dragSort=re({itemSelector:".section-order-item",keyOf:e=>e.dataset.wsId,clearScope:()=>this.editor.shadowRoot?.querySelector("#weather-start-order-list"),onReorder:(e,t)=>{const a=se(this._getWeatherStartLayoutItems(),e=>e.id,e,t);a&&this._saveWeatherStartLayoutItems(a)}})}invalidateOptions(){this._weatherStartAreaOptionsCache=null,this._weatherStartFloorOptionsCache=null}_getWeatherStartAreaOptions(){if(!this._hass)return[];const e=this.editor._getNormalizedAreasDisplay(),t=e?.hidden||[],a=e?.order||[],o=t.join("\0"),i=a.join("\0");if(this._weatherStartAreaOptionsCache&&this._weatherStartAreaOptionsCache.areas===this._hass.areas&&this._weatherStartAreaOptionsCache.hiddenKey===o&&this._weatherStartAreaOptionsCache.orderKey===i)return this._weatherStartAreaOptionsCache.options;const s=function(e,t,a){const o=new Set(t),i=new Map(a.map((e,t)=>[e,t]));return Object.values(e||{}).filter(e=>!o.has(e.area_id)).sort((e,t)=>{const a=i.get(e.area_id)??-1,o=i.get(t.area_id)??-1;return(a>=0?a:9999)-(o>=0?o:9999)||e.name.localeCompare(t.name)})}(this._hass.areas,t,a);return this._weatherStartAreaOptionsCache={areas:this._hass.areas,hiddenKey:o,orderKey:i,options:s},s}_getWeatherStartFloorOptions(){if(!this._hass)return[];const e=this._getWeatherStartAreaOptions();if(this._weatherStartFloorOptionsCache&&this._weatherStartFloorOptionsCache.floors===this._hass.floors&&this._weatherStartFloorOptionsCache.areas===e)return this._weatherStartFloorOptionsCache.options;const t=function(e,t){const a=new Set;let o=!1;for(const e of t)e.floor_id?a.add(e.floor_id):o=!0;const i=Object.values(e||{}).filter(e=>a.has(e.floor_id)).sort((e,t)=>(e.level??9999)-(t.level??9999)||e.name.localeCompare(t.name)).map(e=>({floor_id:e.floor_id,name:e.name,icon:e.icon}));return o&&i.push({floor_id:null,name:(0,n.kg)("sections.areas_other"),icon:"mdi:home-outline"}),i}(this._hass.floors,e);return this._weatherStartFloorOptionsCache={floors:this._hass.floors,areas:e,options:t},t}_normalizeWeatherStartLayoutItems(e){return function(e,t,a,o){const i=new Set(a.map(e=>e.area_id)),s=new Set,r=[],n=(e,t)=>{i.has(e)&&!s.has(e)&&(s.add(e),r.push({...t||{},id:t?.id||`area-${e}`,type:"area",area_id:e}))},c=e=>{const t=a.filter(t=>e.floor_id?t.floor_id===e.floor_id:!t.floor_id);if(0!==t.length){for(const e of t)s.add(e.area_id);r.push({...e})}};for(const i of e)if("area"!==i.type)if("floor"!==i.type)if("areas"!==i.type)r.push({...i});else if(!0===t.group_by_floors)for(const e of o)c(ge(e));else for(const e of a)n(e.area_id);else c(i);else i.area_id&&n(i.area_id,i);for(const e of a)n(e.area_id);return r}(e,this._config,this._getWeatherStartAreaOptions(),this._getWeatherStartFloorOptions())}_getWeatherStartLayoutItems(){const e=this._config.weather_start_layout_items?.length?this._config.weather_start_layout_items.map(e=>({...e})):function(e,t,a){const o=[];for(const i of(0,ce.bL)(e)){const s=e.weather_start_blocks_config?.[i];if("areas"===i)if(!0===e.group_by_floors)for(const e of a)o.push(ge(e));else for(const e of t)o.push({id:`area-${e.area_id}`,type:"area",area_id:e.area_id});else"custom_cards"===i?(e.custom_cards||[]).forEach((e,t)=>{const a=pe(e,t);o.push({id:`custom-card-${a}`,type:"custom_card",custom_card_id:a})}):"custom_sections"===i?(e.custom_sections||[]).forEach((e,t)=>{const a=ue(e,t);o.push({id:`custom-section-${a}`,type:"custom_section",custom_section_id:a})}):o.push({id:i,type:i,...s?.yaml?{yaml:s.yaml,parsed_config:s.parsed_config,_yaml_error:s._yaml_error}:{}})}return o}(this._config,this._getWeatherStartAreaOptions(),this._getWeatherStartFloorOptions());return this._normalizeWeatherStartLayoutItems((0,l.wX)(e,this._config))}_saveWeatherStartLayoutItems(e){this._applyConfig({...this._config,weather_start_layout_items:this._normalizeWeatherStartLayoutItems(e)})}_updateItem(e,t){this._saveWeatherStartLayoutItems(this._getWeatherStartLayoutItems().map(a=>a.id===e?t({...a}):a))}_expandBlock(e){this._expandedWeatherBlocks=new Set([...this._expandedWeatherBlocks,e]),this.requestUpdate()}_toggleWeatherBlockExpanded(e){const t=new Set(this._expandedWeatherBlocks);t.delete(e)||t.add(e),this._expandedWeatherBlocks=t,this.requestUpdate()}_updateWeatherStartItemYaml(e,t){f(()=>{let a;const o=this._getWeatherStartLayoutItems().map(o=>{if(o.id!==e)return o;if(!t.trim())return be(o);const i=function(e){try{const t=b().load(e.trim());return Array.isArray(t)||t&&"object"==typeof t?{parsed_config:t}:{parsed_config:void 0,_yaml_error:"YAML must be a card, section, view with sections, or list of cards"}}catch(e){return{parsed_config:void 0,_yaml_error:(e instanceof Error?e.message.split("\n")[0]:"Invalid YAML")||"Invalid YAML"}}}(t);return a=i._yaml_error,{...o,yaml:t,parsed_config:i.parsed_config,_yaml_error:i._yaml_error}});a?this._applyYamlConfig({...this._config,weather_start_layout_items:o},a):this._saveWeatherStartLayoutItems(o)})}_resetWeatherStartItemYaml(e){this._updateItem(e,be)}_getWeatherStartCustomCardIndex(e,t=this._config.custom_cards||[]){return"custom_card"!==e.type?-1:t.findIndex((t,a)=>pe(t,a)===e.custom_card_id)}_getWeatherStartCustomSectionIndex(e,t=this._config.custom_sections||[]){return"custom_section"!==e.type?-1:t.findIndex((t,a)=>ue(t,a)===e.custom_section_id)}_isHouseStatusItem(e){return"clock"===e.type&&(0,ce.$7)(this._config)}_getWeatherStartItemMeta(e,t,a,o){return this._isHouseStatusItem(e)?{icon:"mdi:home-account",label:(0,n.kg)("sections.house_status")}:function(e,t,a,o,i){if("area"===e.type){const a=t.find(t=>t.area_id===e.area_id);return{icon:a?.icon||"mdi:home-outline",label:a?.name||e.area_id||(0,n.kg)("sections.areas")}}if("floor"===e.type){const t=a.find(t=>t.floor_id===(e.floor_id??null));return{icon:t?.icon||"mdi:floor-plan",label:e.title||t?.name||(0,n.kg)("sections.areas")}}if("custom_card"===e.type)return{icon:"mdi:cards",label:me(o.find((t,a)=>pe(t,a)===e.custom_card_id),(0,n.kg)("editor.new_card"))};if("custom_section"===e.type){const t=i.find((t,a)=>ue(t,a)===e.custom_section_id);return{icon:t?.icon||"mdi:view-grid-plus-outline",label:t?.title||(0,n.kg)("editor.section_custom_sections")}}const s=he.get(e.type);return{icon:s?.icon||"mdi:view-dashboard-outline",label:s?(0,n.kg)(s.labelKey):e.type}}(e,t,this._getWeatherStartFloorOptions(),a,o)}_isWeatherStartItemDisabled(e,t,a){return function(e,t,a,o,i){return!e.parsed_config&&(!!e._yaml_error||("custom_card"===e.type?!o.some((t,a)=>pe(t,a)===e.custom_card_id&&t.parsed_config):"custom_section"===e.type?!i.some((t,a)=>ue(t,a)===e.custom_section_id&&(t.cards||[]).some(e=>e.parsed_config)):"floor"===e.type?!a.some(t=>e.floor_id?t.floor_id===e.floor_id:!t.floor_id):!!he.has(e.type)&&function(e,t){switch(t){case"clock":return!1===e.show_clock_card&&!(0,ce.$7)(e);case"date":return(0,ce.$7)(e);case"summaries":return(0,ce.xR)(e);case"weather_current":case"weather_daily":return!1===e.show_weather;case"weather_hourly":return!1===e.show_weather||"compact_hourly"===(0,l.As)(e);case"weather_details":return 0===(e.weather_sensors||[]).length&&0===(e.pollen_entities||[]).length;case"favorites":return 0===(e.favorite_entities||[]).length;case"light_favorites":return 0===(e.light_favorite_entities||[]).length;case"alarm":return!e.alarm_entity||(0,ce.$7)(e);case"search":return!0!==e.show_search_card;case"overview":return!(e.custom_cards||[]).some(e=>"overview"===(e.target_section||"custom_cards"));case"energy":return!1===e.show_energy;case"plants":return!0!==e.show_plants_section;case"agenda":return!0!==e.show_agenda_section;case"todos":return!0!==e.show_todos_section;case"persons":return!0!==e.show_persons_section;case"vacuums":return!0!==e.show_vacuums_section;case"maintenance":return!0!==e.show_maintenance_section;case"quick_actions":return 0===(e.quick_action_entities||[]).length;case"media":return!0!==e.show_media_section;case"timers":return!0!==e.show_timers_section;case"activity":return!0!==e.show_activity_section;case"alerts":return!0!==e.show_alerts_section;case"waste":return!0!==e.show_waste_section;case"custom_cards":return 0===(e.custom_cards||[]).length;case"custom_sections":return 0===(e.custom_sections||[]).length;case"summaries":return!1===e.show_light_summary&&!1===e.show_covers_summary&&!1===e.show_security_summary&&!1===e.show_battery_summary&&!0!==e.show_climate_summary&&!0!==e.show_windows_summary&&!0!==e.show_maintenance_tile;default:return!1}}(t,e.type)))}(e,this._config,this._getWeatherStartAreaOptions(),t,a)}_removeWeatherStartItem(e){const t=this._getWeatherStartLayoutItems(),a=t.find(t=>t.id===e),o=t.filter(t=>t.id!==e);if(a){if("custom_card"===a.type){const e=[...this._config.custom_cards||[]],t=this._getWeatherStartCustomCardIndex(a,e);t>=0&&e.splice(t,1);const i={...this._config,weather_start_layout_items:o};return e.length>0?i.custom_cards=e:delete i.custom_cards,void this._applyConfig(i)}if("custom_section"===a.type){const e=[...this._config.custom_sections||[]],t=this._getWeatherStartCustomSectionIndex(a,e);t>=0&&e.splice(t,1);const i={...this._config,weather_start_layout_items:o};return e.length>0?i.custom_sections=e:delete i.custom_sections,void this._applyConfig(i)}this._saveWeatherStartLayoutItems(o)}else this._saveWeatherStartLayoutItems(o)}_addWeatherStartSummaries(){const e=this._getWeatherStartLayoutItems();e.some(e=>"summaries"===e.type)||(e.push({id:ve("summaries"),type:"summaries",summary_size:"mini"}),this._saveWeatherStartLayoutItems(e),this._expandBlock(e[e.length-1].id))}_addWeatherStartArea(e){const t=e.target.value;if(!t)return;const a=this._getWeatherStartLayoutItems();a.push({id:ve(`area-${t}`),type:"area",area_id:t}),this._saveWeatherStartLayoutItems(a),e.target.value=""}_addWeatherStartFloor(e){const t=e.target.value;if(!t)return;const a="__none__"===t?null:t,o=this._getWeatherStartFloorOptions().find(e=>e.floor_id===a),i=this._getWeatherStartLayoutItems();i.push({id:ve(`floor-${a||"none"}`),type:"floor",floor_id:a,title:o?.name}),this._saveWeatherStartLayoutItems(i),e.target.value=""}_addWeatherStartSection(){const e=ve("section"),t=[...this._config.custom_sections||[],{id:e,title:"",icon:"",cards:[]}],a=[...this._getWeatherStartLayoutItems(),{id:`custom-section-${e}`,type:"custom_section",custom_section_id:e}],o={...this._config,custom_sections:t,weather_start_layout_items:a};this._applyConfig(o),this._expandBlock(`custom-section-${e}`)}_toggleWeatherStartItemStack(e,t){this._updateItem(e,e=>(t?e.stack_with_previous=!0:delete e.stack_with_previous,e))}_weatherStartTitleChanged(e,t){const a=t.trim();this._updateItem(e,e=>(a?e.title=a:delete e.title,e))}_weatherStartSummarySizeChanged(e,t){this._updateItem(e,e=>({...e,summary_size:t}))}}function we(e){const t={...e};return delete t._yaml_error,t}const ke=o.AH`
  /* -- Card Picker Overlay -------------------------------------------- */
  .card-picker-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .card-picker-dialog {
    background: var(--card-background-color, #fff);
    border-radius: var(--ha-card-border-radius, 12px);
    width: 100%;
    max-width: 560px;
    max-height: 82vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }
  .card-picker-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--divider-color);
    flex-shrink: 0;
  }
  .card-picker-header-title {
    flex: 1;
    font-weight: 500;
    font-size: 15px;
    color: var(--primary-text-color);
  }
  .card-picker-icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--secondary-text-color);
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    line-height: 1;
    transition: color 0.15s ease;
  }
  .card-picker-icon-btn:hover {
    color: var(--primary-text-color);
  }
  .card-picker-search-row {
    padding: 10px 16px 6px;
    flex-shrink: 0;
  }
  .card-picker-search-row input {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font-size: 13px;
    font-family: inherit;
    outline: none;
  }
  .card-picker-search-row input:focus {
    border-color: var(--primary-color);
  }
  .card-type-grid {
    flex: 1;
    overflow-y: auto;
    padding: 8px 16px 16px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .card-type-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12px 6px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
    cursor: pointer;
    gap: 6px;
    transition:
      border-color 0.15s ease,
      background 0.15s ease;
    font-family: inherit;
    min-height: 72px;
  }
  .card-type-btn:hover {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 8%, var(--card-background-color));
  }
  .card-type-btn ha-icon {
    color: var(--primary-color);
  }
  .card-type-btn span {
    font-size: 11px;
    color: var(--primary-text-color);
    text-align: center;
    line-height: 1.3;
  }
  .card-editor-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .card-editor-visual-host {
    display: block;
  }
  .card-editor-yaml-label {
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .card-editor-yaml-area {
    width: 100%;
    box-sizing: border-box;
    min-height: 160px;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font-size: 12px;
    font-family: monospace;
    resize: vertical;
    outline: none;
  }
  .card-editor-yaml-area:focus {
    border-color: var(--primary-color);
  }
  .card-picker-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid var(--divider-color);
    flex-shrink: 0;
  }
  .btn-secondary {
    padding: 10px 20px;
    border-radius: var(--ha-card-border-radius, 12px);
    border: 1px solid var(--divider-color);
    background: var(--card-background-color);
    color: var(--primary-text-color);
    cursor: pointer;
    font-weight: 500;
    font-family: inherit;
    font-size: 14px;
    transition: border-color 0.2s ease;
  }
  .btn-secondary:hover {
    border-color: var(--primary-color);
  }
`,xe=o.AH`
  /* -- Custom view/card/badge items ---------------------------------- */
  .custom-item {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    padding: 16px;
    margin-bottom: 12px;
    background: var(--card-background-color);
  }
  .custom-item-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .custom-item-header strong {
    font-size: 14px;
    font-weight: 500;
  }
  .custom-item-fields {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .area-custom-card-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .custom-card-target {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .custom-card-target label {
    flex: 0 0 38%;
    font-size: 14px;
  }
  .custom-card-target select {
    flex: 1;
    min-width: 0;
  }
  .custom-item-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .custom-item-row > * {
    min-width: 0;
  }
  .weather-start-add-row {
    align-items: stretch;
    margin-top: 10px;
  }
  .weather-start-add-row .btn-primary {
    flex: 0 1 auto;
    padding: 10px 14px;
  }
  .weather-start-add-row select {
    flex: 1 1 180px;
    min-width: 160px;
  }
  .custom-item-validation:empty {
    display: none;
  }
  .yaml-status {
    --mdc-icon-size: 18px;
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 8px 0 0;
    font-size: 13px;
  }
  .yaml-status.error {
    color: var(--error-color);
  }
  .yaml-status.valid {
    color: var(--success-color, green);
  }
  .custom-content-grid {
    display: grid;
    gap: 24px;
  }
  .subsection-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-color);
  }
  .subsection-title a {
    --mdc-icon-size: 20px;
    margin-left: auto;
    color: var(--secondary-text-color);
  }
`,$e=o.AH`
  /* -- Entity groups ------------------------------------------------- */
  .entity-groups {
    display: grid;
    gap: 8px;
  }
  .entity-group {
    min-width: 0;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    overflow: hidden;
  }
  .entity-group-header {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 4px 12px;
    box-sizing: border-box;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.15s ease;
  }
  .entity-group-header:hover {
    background: var(--secondary-background-color);
  }
  .group-checkbox[data-indeterminate='true'] {
    opacity: 0.6;
  }
  .entity-group-header ha-icon {
    --mdc-icon-size: 20px;
    color: var(--secondary-text-color);
  }
  .group-name {
    flex: 1;
    font-weight: 500;
    font-size: 14px;
  }
  .entity-count {
    min-width: 24px;
    padding: 2px 6px;
    box-sizing: border-box;
    border-radius: 10px;
    background: var(--secondary-background-color);
    color: var(--secondary-text-color);
    font-size: 12px;
    text-align: center;
  }
  .expand-button-small {
    background: none;
    border: none;
    padding: 4px;
    cursor: pointer;
    color: var(--secondary-text-color);
  }
  .expand-button-small.expanded .expand-icon-small {
    transform: rotate(90deg);
  }
  .expand-icon-small {
    --mdc-icon-size: 20px;
    transition: transform 0.2s;
  }

  /* -- Entity list --------------------------------------------------- */
  .entity-list {
    padding: 8px 12px;
    border-top: 1px solid var(--divider-color);
  }
  .entity-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
  }
  .entity-name {
    flex: 1;
    font-size: 14px;
  }
  .entity-id {
    font-size: 11px;
    color: var(--secondary-text-color);
    font-family: 'Roboto Mono', monospace;
    overflow-wrap: anywhere;
  }
  .empty-state {
    margin-bottom: 12px;
    padding: 16px;
    border: 1px dashed var(--divider-color);
    border-radius: 8px;
    text-align: center;
    color: var(--secondary-text-color);
  }

  /* -- Badge entity management --------------------------------------- */
  .badge-separator {
    padding: 8px 0 4px;
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
    border-top: 1px dashed var(--divider-color);
    margin-top: 4px;
  }
  .badge-additional-item {
    padding-left: 0;
  }
  .badge-add-section {
    display: flex;
    gap: 8px;
    padding: 8px 0 4px;
    align-items: center;
  }
  .badge-entity-picker {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background-color: var(--card-background-color);
    color: var(--primary-text-color);
    font-size: 13px;
  }
  .badge-add-button {
    min-height: 36px;
    padding: 0 16px;
    border: none;
    border-radius: 18px;
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
    cursor: pointer;
    font-weight: 500;
  }
  .badge-name-checkbox {
    margin-left: auto;
    margin-right: 2px;
    width: 14px;
    height: 14px;
    cursor: pointer;
    accent-color: var(--primary-color);
  }
  .badge-name-label {
    font-size: 11px;
    color: var(--secondary-text-color);
    margin-right: 8px;
    white-space: nowrap;
  }

  /* -- Entity search picker ------------------------------------------ */
  .entity-search-picker {
    position: relative;
    flex: 1;
    min-width: 0;
  }
  .entity-search-picker + .description {
    margin-top: 8px;
  }
  .entity-search-input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    font-family: inherit;
    font-size: 14px;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
  }
  .entity-search-input:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  .entity-search-input::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.7;
  }
  .entity-search-results {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 10;
    margin-top: 4px;
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    max-height: 320px;
    overflow-y: auto;
  }
  .entity-search-result {
    display: flex;
    flex-direction: column;
    padding: 10px 14px;
    cursor: pointer;
    transition: background-color 0.1s ease;
    border-bottom: 1px solid var(--divider-color);
  }
  .entity-search-result:last-child {
    border-bottom: none;
  }
  .entity-search-result:hover {
    background: var(--secondary-background-color);
  }
  .entity-search-result .entity-search-name {
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-text-color);
  }
  .entity-search-result .entity-search-id {
    font-size: 11px;
    color: var(--secondary-text-color);
    font-family: 'Roboto Mono', monospace;
    margin-top: 2px;
  }
  .entity-search-no-results {
    padding: 12px 14px;
    color: var(--secondary-text-color);
    font-style: italic;
    font-size: 13px;
  }

  /* -- Favorites / Room Pins list items ------------------------------ */
  .entity-list-container {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    overflow: hidden;
  }
  .entity-list-item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 4px 8px;
    box-sizing: border-box;
    border-bottom: 1px solid var(--divider-color);
    background: var(--card-background-color);
    transition: background-color 0.1s ease;
  }
  .entity-list-item:last-child {
    border-bottom: none;
  }
  .entity-list-item:hover {
    background: var(--secondary-background-color);
  }
  .entity-list-item.dragging {
    opacity: 0.5;
  }
  .entity-list-item.drag-over {
    border-top: 2px solid var(--primary-color);
  }
  .entity-list-item .item-info {
    flex: 1;
    min-width: 0;
    font-size: 14px;
  }
  .entity-list-item .item-name {
    font-weight: 500;
    color: var(--primary-text-color);
  }
  .entity-list-item .item-entity-id {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    color: var(--secondary-text-color);
    font-family: 'Roboto Mono', monospace;
    overflow-wrap: anywhere;
  }
  .entity-list-item .item-area {
    --mdc-icon-size: 14px;
    display: block;
    font-size: 11px;
    color: var(--secondary-text-color);
    margin-top: 2px;
  }
`,Ce=o.AH`
  /* -- Form rows ----------------------------------------------------- */
  .form-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
  }
  .form-row label {
    font-size: 14px;
    color: var(--primary-text-color);
  }
  .form-row > .form-label {
    flex: 0 0 38%;
    min-width: 0;
  }
  .form-row > .form-control,
  .form-row > .form-label + select,
  .form-row > .form-label + input[type='range'],
  .form-row > ha-input,
  .form-row > ha-textfield {
    flex: 1;
    min-width: 0;
  }
  /* Label on the left, control on the right, like Home Assistant's own settings. */
  .toggle-row,
  .choice-row {
    min-height: 40px;
    margin-bottom: 0;
    cursor: pointer;
  }
  .toggle-row > label,
  .toggle-row > span {
    flex: 1;
    padding: 8px 0;
    cursor: pointer;
  }
  .toggle-row > input[type='checkbox'] {
    position: relative;
    order: 1;
    flex: none;
    width: 40px;
    height: 24px;
    margin: 0;
    appearance: none;
    -webkit-appearance: none;
    border-radius: 12px;
    background: color-mix(in srgb, var(--primary-text-color) 28%, transparent);
    cursor: pointer;
    transition: background-color 0.15s ease;
  }
  .toggle-row > input[type='checkbox']::before {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 0.15s ease;
  }
  .toggle-row > input[type='checkbox']:checked {
    background: var(--primary-color);
  }
  .toggle-row > input[type='checkbox']:checked::before {
    transform: translateX(16px);
  }
  .toggle-row > input[type='checkbox']:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .toggle-row > input[type='checkbox']:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .choice-row > input[type='radio'] {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--primary-color);
    cursor: pointer;
  }
  .choice-row > label {
    flex: 1;
    cursor: pointer;
  }
  @media (forced-colors: active) {
    .toggle-row > input[type='checkbox'] {
      appearance: auto;
      -webkit-appearance: auto;
    }
    .toggle-row > input[type='checkbox']::before {
      content: none;
    }
  }
  .form-row label.disabled-label {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .description {
    font-size: 13px;
    color: var(--secondary-text-color);
    margin: 0 0 12px;
    line-height: 1.4;
  }
  .toggle-row + .description {
    margin: -4px 52px 10px 0;
  }
  .description strong {
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .option-groups {
    display: grid;
    gap: 24px;
  }
  .option-group-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-color);
  }
  .option-group-title ha-icon {
    --mdc-icon-size: 20px;
  }
  .option-group + .option-group:not(.option-groups > *) {
    margin-top: 16px;
  }

  /* -- Native <select> — HA-like ------------------------------------- */
  select,
  .form-row select {
    cursor: pointer;
    font-family: inherit;
    font-size: 14px;
    padding: 10px 32px 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background-color: var(--card-background-color);
    color: var(--primary-text-color);
    appearance: none;
    -webkit-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath fill='%236e6e6e' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 16px;
    transition: border-color 0.2s ease;
  }
  select:focus,
  .form-row select:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  select:hover,
  .form-row select:hover {
    border-color: var(--primary-color);
  }

  /* -- Native <input type="text/number"> — HA-like ------------------- */
  input[type='text'],
  input[type='number'] {
    font-family: inherit;
    font-size: 14px;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    transition: border-color 0.2s ease;
    box-sizing: border-box;
  }
  input[type='text']:focus,
  input[type='number']:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  input[type='text']:hover,
  input[type='number']:hover {
    border-color: var(--primary-color);
  }
  input[type='text']::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.7;
  }

  /* -- Native <textarea> — YAML editors ------------------------------ */
  textarea {
    font-family: 'Roboto Mono', 'SFMono-Regular', 'Consolas', 'Liberation Mono', monospace;
    font-size: 12px;
    line-height: 1.5;
    padding: 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    resize: vertical;
    min-height: 80px;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
    tab-size: 2;
  }
  textarea:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  textarea:hover {
    border-color: var(--primary-color);
  }
  textarea::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.7;
    font-family: inherit;
  }

  /* -- Buttons — HA-like --------------------------------------------- */
  button {
    font-family: inherit;
    font-size: 14px;
  }
  .btn-primary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 18px;
    border: none;
    border-radius: 20px;
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.15s ease;
  }
  .btn-primary + .description,
  .custom-item-row + .description {
    margin-top: 12px;
  }
  .custom-item > .text-btn {
    margin-top: 12px;
  }
  .btn-primary:hover {
    background: color-mix(in srgb, var(--primary-color) 24%, transparent);
  }
  .btn-primary ha-icon {
    --mdc-icon-size: 18px;
  }
  .card-picker-footer .btn-primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .card-picker-footer .btn-primary:hover {
    opacity: 0.9;
  }
  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 1px;
  }
  .btn-remove,
  .badge-remove-btn {
    --mdc-icon-size: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 36px;
    height: 36px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: none;
    color: var(--secondary-text-color);
    cursor: pointer;
    transition:
      color 0.15s ease,
      background-color 0.15s ease;
  }
  .btn-remove:hover,
  .badge-remove-btn:hover {
    background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
    color: var(--error-color, #db4437);
  }
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--secondary-text-color);
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    transition: color 0.15s ease;
  }
  .icon-btn:hover {
    color: var(--primary-text-color);
  }
  .text-btn,
  .tag-button {
    background: none;
    border: 1px solid var(--divider-color);
    cursor: pointer;
    color: var(--secondary-text-color);
    padding: 6px 14px;
    border-radius: 16px;
    font-size: 13px;
    transition:
      color 0.15s ease,
      border-color 0.15s ease;
  }
  .tag-button {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 3px 10px;
    font-size: 12px;
  }
  .text-btn:hover,
  .tag-button:hover {
    color: var(--primary-text-color);
    border-color: var(--primary-color);
  }
`,Se=o.AH`
  /* -- Base layout --------------------------------------------------- */
  .card-config {
    padding: 16px;
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, sans-serif));
    font-size: var(--ha-font-size-m, var(--mdc-typography-body1-font-size, 14px));
    color: var(--primary-text-color);
  }
  .option-search {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .option-search-icon {
    --mdc-icon-size: 20px;
    position: absolute;
    top: 12px;
    left: 14px;
    color: var(--secondary-text-color);
    pointer-events: none;
  }
  .option-search-input {
    width: 100%;
    height: 44px;
    box-sizing: border-box;
    padding: 0 16px 0 44px;
    border: 1px solid transparent;
    border-radius: 22px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font: inherit;
  }
  .option-search-input:focus {
    outline: none;
    border-color: var(--primary-color);
  }
  .option-search-results {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 320px;
    margin: 0;
    padding: 0;
    overflow: auto;
    list-style: none;
  }
  .option-search-result {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    padding: 8px 10px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .option-search-result:disabled {
    opacity: 0.7;
    cursor: default;
  }
  .option-search-result:hover:not(:disabled),
  .option-search-result:focus-visible {
    border-color: var(--primary-color);
  }
  .option-search-meta {
    color: var(--secondary-text-color);
    font-size: 0.85em;
  }
  .option-search-changed {
    align-self: flex-end;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid var(--divider-color, #e8e8e8);
    border-radius: 16px;
    background: none;
    color: var(--secondary-text-color);
    font-size: 13px;
    cursor: pointer;
  }
  .option-search-changed[aria-pressed='true'] {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-text-color);
  }
  .editor-tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    margin: 12px 0;
    padding: 4px;
    border-radius: 16px;
    background: var(--secondary-background-color);
  }
  .editor-tab {
    --mdc-icon-size: 22px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
    padding: 8px 2px;
    border: none;
    border-radius: 12px;
    background: none;
    color: var(--secondary-text-color);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
  .editor-tab > span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .editor-tab[aria-selected='true'] {
    background: var(--card-background-color, #fff);
    color: var(--primary-color);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  }
  /* The panels of the open tab are rows separated by lines. */
  .panel-group {
    border: 1px solid var(--divider-color, #e8e8e8);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color, #fff);
  }
  .section.panel {
    overflow: visible;
  }
  .section.panel.collapsed {
    overflow: hidden;
  }
  .section.panel + .section.panel {
    border-top: 1px solid var(--divider-color, #e8e8e8);
  }
  .panel-header {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 64px;
    padding: 10px 14px;
    background: none;
    border: none;
    border-radius: var(--ha-card-border-radius, 12px);
    cursor: pointer;
    font: inherit;
    color: var(--primary-text-color);
    text-align: left;
  }
  .panel-header:hover {
    background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
  }
  .panel-header:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }
  .panel-icon {
    --mdc-icon-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
  }
  .panel-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .panel-title {
    font-size: 15px;
    font-weight: 500;
  }
  .panel-description {
    font-size: 13px;
    line-height: 1.35;
    color: var(--secondary-text-color);
  }
  .panel-chevron {
    --mdc-icon-size: 22px;
    flex: none;
    color: var(--secondary-text-color);
    transition: transform 0.2s ease;
  }
  .panel.collapsed .panel-chevron {
    transform: rotate(-90deg);
  }
  .panel-body {
    padding: 4px 16px 20px;
  }
  .panel-body > .section + .section {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid var(--divider-color, #e8e8e8);
  }
  .section-title {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 500;
    color: var(--primary-text-color);
  }
`,Ae=o.AH`
  /* -- Area list ----------------------------------------------------- */
  .area-list {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    overflow: hidden;
  }
  .area-item {
    border-bottom: 1px solid var(--divider-color);
    background: var(--card-background-color);
  }
  .area-item:last-child {
    border-bottom: none;
  }
  .area-item.dragging {
    opacity: 0.5;
  }
  .area-item.drag-over {
    border-top: 2px solid var(--primary-color);
  }
  .area-header {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 4px 8px;
    box-sizing: border-box;
  }
  .drag-handle,
  .entity-list-item .drag-icon {
    --mdc-icon-size: 20px;
    flex: none;
    color: var(--secondary-text-color);
    cursor: grab;
    user-select: none;
  }
  .drag-handle:active,
  .entity-list-item .drag-icon:active {
    cursor: grabbing;
  }
  .area-checkbox,
  .group-checkbox,
  .entity-checkbox {
    flex: none;
    width: 18px;
    height: 18px;
    margin: 0;
    cursor: pointer;
    accent-color: var(--primary-color);
  }
  .area-name {
    flex: 1;
    min-width: min-content;
    font-size: 14px;
    font-weight: 500;
  }
  .area-icon {
    --mdc-icon-size: 22px;
    flex: none;
    color: var(--secondary-text-color);
  }
  .nav-pin-button {
    background: none;
    border: none;
    padding: 8px;
    cursor: pointer;
    color: var(--secondary-text-color);
    opacity: 0.5;
    transition:
      opacity 0.15s,
      color 0.15s;
    display: flex;
    align-items: center;
  }
  .nav-pin-button.pinned {
    color: var(--primary-color);
    opacity: 1;
  }
  .nav-pin-button:hover:not(:disabled) {
    opacity: 1;
  }
  .nav-pin-button:disabled {
    opacity: 0.2;
    cursor: not-allowed;
  }
  .expand-button {
    background: none;
    border: none;
    padding: 8px;
    cursor: pointer;
    color: var(--secondary-text-color);
  }
  .expand-button:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
  .expand-button.expanded .expand-icon {
    transform: rotate(90deg);
  }
  .expand-icon {
    --mdc-icon-size: 22px;
    transition: transform 0.2s;
  }
  .area-content > *,
  .area-content .custom-item {
    min-width: 0;
    margin: 0;
  }
  .area-custom-cards {
    display: grid;
    gap: 12px;
  }
  .area-custom-cards-header {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .area-custom-cards .description {
    margin: 0;
  }
  .area-content {
    display: grid;
    gap: 12px;
    padding: 12px;
    border-top: 1px solid var(--divider-color);
    background: var(--secondary-background-color);
  }
  .loading-placeholder {
    padding: 12px;
    text-align: center;
    color: var(--secondary-text-color);
    font-style: italic;
  }

  /* -- Section order list --------------------------------------------- */
  .section-order-list {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    overflow: hidden;
  }
  .section-order-item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 4px 8px;
    box-sizing: border-box;
    background: var(--card-background-color);
    transition: opacity 0.2s;
  }
  .section-order-item.dragging {
    opacity: 0.4;
  }
  .section-order-item.drag-over {
    border-top: 2px solid var(--primary-color);
  }
  .section-order-item.disabled {
    opacity: 0.5;
  }
  .section-order-item .section-icon {
    --mdc-icon-size: 22px;
    flex: none;
    color: var(--secondary-text-color);
  }
  .section-order-list > div + div > .section-order-item,
  .section-order-list > .section-order-item + .section-order-item {
    border-top: 1px solid var(--divider-color);
  }
  .section-order-details {
    padding: 12px;
    border-top: 1px solid var(--divider-color);
    background: var(--secondary-background-color);
  }
  .override-icon {
    --mdc-icon-size: 18px;
    color: var(--primary-color);
  }
  .section-order-item .section-label {
    flex: 1;
    font-size: 14px;
    font-weight: 500;
  }
  .stack-move-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    min-height: 40px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .stack-move-button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }
  .stack-move-button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .section-order-item .section-hidden-tag {
    font-size: 12px;
    color: var(--secondary-text-color);
    font-style: italic;
    margin-left: 8px;
  }
  .section-order-compact {
    margin-top: 8px;
    padding: 10px 12px;
    border: 1px dashed var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
  }
  .compact-title {
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  .compact-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .compact-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 999px;
    background: var(--card-background-color);
    color: var(--secondary-text-color);
    font-size: 12px;
    border: 1px solid var(--divider-color);
  }
  .compact-chip ha-icon {
    --mdc-icon-size: 14px;
  }
`,Oe=o.AH`
  /* -- Option panels (labelled selects, grouped options) ------------- */
  .form-row .row-icon {
    --mdc-icon-size: 20px;
    margin-right: 10px;
    color: var(--secondary-text-color);
    vertical-align: middle;
  }
  * + h3.subsection-title,
  .description + .subsection-title,
  .form-row + .subsection-title,
  ha-textfield + .subsection-title,
  ha-input + .subsection-title {
    margin-top: 24px;
  }
  /* Options that belong to the switch above them. */
  .nested-options {
    margin: 0 0 12px;
    padding: 4px 0 4px 14px;
    border-left: 2px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
  }
  .nested-options > :last-child {
    margin-bottom: 0;
  }
  .nested-options + .subsection-title {
    margin-top: 24px;
  }
  .more-options {
    margin-top: 16px;
    border-top: 1px solid var(--divider-color, #e8e8e8);
  }
  .more-options:first-child {
    margin-top: 0;
    border-top: none;
  }
  .more-options > summary {
    padding: 14px 0;
    font-weight: 500;
    cursor: pointer;
  }
  .description + .option-group-title,
  .form-row + .option-group-title {
    margin-top: 20px;
  }
  .nested-title {
    margin: 8px 0;
    font-size: 14px;
    font-weight: 500;
  }
  .entity-list-block {
    margin-bottom: 12px;
    outline: none;
  }
  .entity-menu {
    width: 100%;
    margin-bottom: 12px;
  }
  .entity-search-picker {
    margin-bottom: 12px;
  }
  .placement-row {
    min-height: 48px;
    margin-bottom: 0;
  }
  .placement-row > label {
    flex: 1;
    min-width: 0;
  }
  .placement-row > select {
    flex: 0 1 48%;
    min-width: 0;
  }
  /* -- Status tiles --------------------------------------------------- */
  .status-tile > .toggle-row {
    flex: 1;
    min-width: 0;
  }
  .status-tile > .toggle-row > label,
  .status-tile > .section-label {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .status-tile-moves {
    display: flex;
    flex: none;
  }
  .status-tile .stack-move-button {
    --mdc-icon-size: 20px;
    min-width: 32px;
  }
  .section-order-list + .subsection-title {
    margin-top: 24px;
  }
  .list-hint {
    margin-top: 12px;
  }
  /* -- Quick start ---------------------------------------------------- */
  .presets {
    margin-bottom: 16px;
  }
  .presets-title {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 500;
  }
  .presets-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .preset {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color);
    color: var(--primary-text-color);
    text-align: start;
    cursor: pointer;
  }
  .preset ha-icon {
    color: var(--primary-color);
  }
  .preset[aria-pressed='true'] {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 10%, var(--card-background-color));
  }
  .preset-name {
    font-weight: 500;
  }
  .preset-description {
    font-size: 12px;
    line-height: 1.35;
    color: var(--secondary-text-color);
  }
`,qe=[o.AH`
  :host {
    display: block;
  }
  .panel-title {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .custom-item {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  @media (max-width: 480px) {
    :host .form-row:not(.toggle-row, .choice-row) {
      flex-direction: column;
      align-items: stretch;
      gap: 4px;
    }
    :host .form-row:not(.toggle-row, .choice-row) > select,
    :host .form-row:not(.toggle-row, .choice-row) > input {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      flex: none !important;
    }
    :host .form-row > .form-label {
      flex-basis: auto;
      min-width: 0;
      overflow-wrap: anywhere;
    }
  }
`,Se,Ce,Ae,$e,xe,o.AH`
  /* -- Mobile responsive --------------------------------------------- */
  @media (max-width: 600px) {
    .card-config {
      padding: 12px 8px;
    }
    select,
    .form-row select {
      width: 100%;
      min-width: 0;
      padding: 8px 28px 8px 10px;
    }
    input[type='text'],
    input[type='number'] {
      width: 100%;
      padding: 8px 10px;
    }
    textarea {
      font-size: 11px;
      padding: 10px;
      min-height: 60px;
    }

    .entity-search-picker {
      width: 100%;
    }
    .entity-search-results {
      max-height: 240px;
    }
    .entity-search-result {
      padding: 8px 10px;
    }

    .custom-item {
      padding: 12px;
    }
    .custom-item-row {
      flex-direction: column;
    }

    /* In a column the basis would be a height. */
    .weather-start-add-row select {
      flex-basis: auto;
    }
    .weather-start-add-row .btn-primary,
    .weather-start-add-row select {
      width: 100%;
    }

    .badge-add-section,
    .entity-item {
      flex-wrap: wrap;
    }
  }
`,ke,Oe];a(7773);var Ke=a(2654);class Le{constructor(e){this.diagnostics=e,this.cache=null}invalidate(){this.cache=null}all(e,t){if(!e)return[];if(this.cache&&this.cache.config===t&&this.cache.entities===e.entities&&this.cache.devices===e.devices&&!function(e,t){if(e===t)return!1;const a=Object.keys(t);return a.length!==Object.keys(e).length||a.some(a=>!e[a]||e[a].attributes.friendly_name!==t[a].attributes.friendly_name)}(this.cache.states,e.states))return this.cache.states=e.states,this.cache.options;const a=e.entities||{},o=Object.values(e.devices||{}),i=new Map(o.map(e=>[e.id,e])),s=new Map;o.forEach(e=>{const t=(0,Ke.i)(e,e=>i.get(e));t&&s.set(e.id,t)});const r=new Set(this.diagnostics.analyze(t).references.map(e=>e.entityId)),d=[...new Set([...Object.keys(e.states),...r])].filter(t=>function(e,t,a){return!V(e,t)||a.has(t)}(e,t,r)).map(t=>{const o=a[t];let i=o?.area_id;return!i&&o?.device_id&&(i=s.get(o.device_id)??null),{entity_id:t,name:(0,c.mF)(t,e)+(V(e,t)?` (${(0,n.kg)("editor.entity_existing_restricted")})`:""),area_id:i,device_area_id:i}}).sort((e,t)=>e.name.localeCompare(t.name));return this.cache={config:t,entities:e.entities,devices:e.devices,states:e.states,options:d},d}filter(e,t,a,o){if(!e||a.length<2)return[];const i=a.toLowerCase(),s=this.all(e,t).filter(e=>!(o&&!o(e))&&(e.name.toLowerCase().includes(i)||e.entity_id.toLowerCase().includes(i)));return s.sort((e,t)=>{const a=e.name.toLowerCase(),o=t.name.toLowerCase(),s=e.entity_id.toLowerCase(),r=t.entity_id.toLowerCase(),n=a===i||s===i;if(n!==(o===i||r===i))return n?-1:1;const c=a.startsWith(i)||s.startsWith(i)||s.split(".")[1]?.startsWith(i);return c!==(o.startsWith(i)||r.startsWith(i)||r.split(".")[1]?.startsWith(i))?c?-1:1:a.localeCompare(o)}),s.slice(0,21)}}var Pe=a(6256);const ze={weather_entity:"overviewSections",overview_max_columns:"design",overview_area_card_columns:"areaCards",weather_start_weather_mode:"overviewSections",weather_start_date_card:"header",show_alarm_tile:"summaries",show_lock_tiles:"summaries",show_light_summary:"summaries",show_covers_summary:"summaries",show_security_summary:"summaries",show_climate_summary:"summaries",show_battery_summary:"summaries",show_windows_summary:"summaries",show_maintenance_tile:"summaries",compact_overview_summaries:"summaries",show_person_badges:"overviewSections",show_unavailable_alert_badge:"header",show_now_playing_badge:"overviewSections",show_sun_badge:"header",show_updates_badge:"overviewSections",show_house_status:"header",show_house_status_weather:"header",show_sun_tiles:"overviewSections",show_clock_card:"header",show_search_card:"header",house_mode_entity:"header",alarm_entity:"header",power_badge_entity:"header",show_security_view:"securityPage",group_security_by_areas:"securityPage",hide_hidden_areas_in_security:"securityPage",show_security_activity:"securityPage",show_light_view:"lightsPage",group_lights_by_floors:"lightsPage",group_lights_by_areas:"lightsPage",nested_light_groups:"lightsPage",show_covers_view:"coversPage",group_covers_by_floors:"coversPage",group_covers_by_areas:"coversPage",show_partially_open_covers:"coversPage",show_climate_view:"climatePage",show_climate_air_quality:"climatePage",show_battery_view:"batteryPage",show_area_in_battery_view:"batteryPage",group_batteries_by_areas:"batteryPage",hide_mobile_app_batteries:"batteryPage",hide_battery_notes_entities:"batteryPage",battery_critical_threshold:"batteryPage",battery_low_threshold:"batteryPage",hide_unavailable_entities:"design",dense_section_placement:"design",hide_completed_todos:"overviewSections",favorites_show_state:"favorites",favorites_hide_last_changed:"favorites",room_pins_show_state:"roomPins",room_pins_hide_last_changed:"roomPins",group_by_floors:"areaCards",show_switches_on_areas:"areaCards",show_alerts_on_areas:"areaCards",highlight_lit_areas:"areaCards",show_locks_in_rooms:"areaOptions",show_automations_in_rooms:"areaOptions",show_scripts_in_rooms:"areaOptions",show_vacuums_section_in_rooms:"areaOptions",show_switches_section_in_rooms:"areaOptions",show_helpers_section_in_rooms:"areaOptions",show_sensors_section_in_rooms:"areaOptions",show_cover_controls_in_rooms:"areaOptions",show_climate_activity:"areaOptions",extended_tile_controls:"areaOptions",show_cameras_in_rooms:"areaOptions",camera_live_toggle:"areaOptions",camera_pause_when_hidden:"areaOptions",show_energy_in_rooms:"areaOptions",show_ups_in_rooms:"areaOptions",hide_grouped_climate_members:"areaOptions",show_window_contacts_in_rooms:"areaOptions",show_door_contacts_in_rooms:"areaOptions",show_garage_door_contacts_in_rooms:"areaOptions",use_default_area_sort:"areas",show_cctv_view:"securityPage",show_maintenance_view:"batteryPage",camera_renderer:null},Ve=[{key:"status_tile_entities",labelKey:"editor.status_tile_entities",panel:"summaries"},{key:"status_tile_order",labelKey:"editor.panel_summaries",panel:"summaries"},{key:"alerts_hidden",labelKey:"sections.alerts",panel:"overviewSections"},{key:"appliance_entities",labelKey:"editor.appliance_entities",panel:"overviewSections"},{key:"waste_entities",labelKey:"editor.waste_entities",panel:"overviewSections"},{key:"agenda_calendar_entities",labelKey:"editor.agenda_calendar_entities",panel:"overviewSections"},{key:"todos_entities",labelKey:"editor.todos_entities",panel:"overviewSections"},{key:"favorite_entities",labelKey:"editor.panel_favorites",panel:"favorites"},{key:"light_favorite_entities",labelKey:"editor.light_favorites",panel:"favorites"},{key:"quick_action_entities",labelKey:"editor.quick_actions",panel:"favorites"},{key:"room_pin_entities",labelKey:"editor.panel_roomPins",panel:"roomPins"},{key:"areas_display",labelKey:"editor.panel_areas",panel:"areas"},{key:"areas_options",labelKey:"editor.panel_areas",panel:"areas"},{key:"custom_views",labelKey:"editor.section_custom_views",panel:"customContent"},{key:"custom_badges",labelKey:"editor.section_custom_badges",panel:"customContent"},{key:"custom_cards",labelKey:"editor.panel_sectionOrder",panel:"sectionOrder"},{key:"custom_sections",labelKey:"editor.section_custom_sections",panel:"sectionOrder"},{key:"sections_order",labelKey:"editor.panel_sectionOrder",panel:"sectionOrder"},{key:"weather_start_order",labelKey:"editor.panel_sectionOrder",panel:"sectionOrder"},{key:"weather_start_layout_items",labelKey:"editor.panel_sectionOrder",panel:"sectionOrder"},{key:"hidden_section_headings",labelKey:"editor.hidden_section_headings",panel:"overviewSections"},{key:"show_summary_views",labelKey:"editor.show_summary_views",panel:"navigation"},{key:"show_room_views",labelKey:"editor.show_room_views",panel:"navigation"},{key:"show_energy_view",labelKey:"editor.show_energy_view",panel:"navigation"},{key:"security_extra_entities",labelKey:"editor.security_extra_entities",panel:"securityPage"},{key:"show_cameras_in_security",labelKey:"editor.show_cameras_in_security",panel:"securityPage"},{key:"theme",labelKey:"editor.theme",panel:"design"},{key:"background",labelKey:"editor.background_image",panel:"design"},{key:"view_visible_users",labelKey:"editor.user_visibility",panel:"visibility"},{key:"section_visible_users",labelKey:"editor.user_visibility",panel:"visibility"},{key:"room_visibility",labelKey:"editor.room_visibility",panel:"visibility"}];function We(e){return e.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()}function Ie(e){const t=(0,n.kg)(e);return t===e?"":t}function Ee(e,t){const a=function(e,t){const a=e;if(void 0!==a[t])return a[t];for(const e of d.G[t]??[])if(void 0!==a[e])return a[e]}(e,t);if(null==a||""===a)return!1;if(Array.isArray(a))return a.length>0;if("object"==typeof a)return Object.keys(a).length>0;const o=h(t);if(!o)return!0;if("entity"===o.kind)return!0;const i=p(t,e);return void 0===i||a!==i}function De(e,t,a=!1){const o=Reflect.get(e,t);return a?!1!==o:!0===o}function Te(e,t,a={}){const i=!0===a.defaultOn;return o.qy`
    ${e.checkbox(a.id??t.replace(/_/g,"-"),(0,n.kg)(a.labelKey??`editor.${t}`),De(e.config,t,i),a=>e.toggle(t,a,i),!0===a.disabled)}
    ${!1===a.description?"":o.qy`<div class="description">${(0,n.kg)(`editor.${t}_desc`)}</div>`}
  `}function Me(e,t,a,i,s){return o.qy`
    <div class="form-row">
      <label for=${e} class="form-label">${t}</label>
      <select
        id=${e}
        class="form-control"
        @change=${e=>s(e.target.value)}
      >
        ${i.map(e=>o.qy`<option value=${e.value} ?selected=${e.value===a}>${e.label}</option>`)}
      </select>
    </div>
  `}function je(e){return o.qy`<div class="nested-options">${e}</div>`}function He(e,t){return e?o.qy`<span class="yaml-status error"><ha-icon icon="mdi:alert-circle"></ha-icon>${e}</span>`:t?o.qy`<span class="yaml-status valid"
      ><ha-icon icon="mdi:check-circle"></ha-icon>${(0,n.kg)("editor.yaml_valid")}</span
    >`:o.s6}function Re(e){return o.qy`
    <div class="section">
      <div class="description">${(0,n.kg)("editor.section_custom_content_desc")}</div>
      <div class="empty-state" style="margin-bottom: 12px;">
        ${(0,n.kg)("editor.custom_content_weather_start_hint")}
      </div>
      <div class="custom-content-grid">
        ${function(e){const t=e._config.custom_badges||[];return o.qy`
    <div class="editor-subsection">
      <div class="subsection-title">
        ${(0,n.kg)("editor.section_custom_badges")}
        <a
          href="https://github.com/Cyberhunter88/dashboard-strategy/blob/main/assets/Custom-Badges-hinzufugen.webp"
          target="_blank"
          rel="noopener"
          title=${(0,n.kg)("editor.video_tutorial")}
          ><ha-icon icon="mdi:help-circle-outline"></ha-icon
        ></a>
      </div>

      <div id="custom-badges-list">
        ${0===t.length?o.qy`<div class="empty-state">${(0,n.kg)("editor.no_custom_badges")}</div>`:t.map((t,a)=>function(e,t,a){return o.qy`
    <div class="custom-item" data-index=${a}>
      <div class="custom-item-header">
        <strong>Badge ${a+1}</strong>
        <button class="btn-remove" @click=${()=>e._removeCustomBadge(a)}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
      <textarea
        rows="4"
        placeholder="type: entity&#10;entity: sun.sun"
        .value=${t.yaml||""}
        style="width: 100%;"
        @change=${t=>e._updateCustomBadgeYaml(a,t.target.value)}
      ></textarea>
      <div class="custom-item-validation">${i=t,He(i._yaml_error,Boolean(i.yaml))}</div>
    </div>
  `;var i}(e,t,a))}
      </div>

      <button class="btn-primary" style="margin-top: 8px;" @click=${()=>e._addCustomBadge()}>
        ${(0,n.kg)("editor.add_custom_badge")}
      </button>
      <div class="description">${(0,n.kg)("editor.custom_badges_help")}</div>
    </div>
  `}(e)} ${function(e,t=!1){const a=e._config.custom_views||[];return o.qy`
    <div class=${t?"editor-subsection":"section"}>
      <div class=${t?"subsection-title":"section-title"}>
        ${(0,n.kg)("editor.section_custom_views")}
        <a
          href="https://github.com/Cyberhunter88/dashboard-strategy/blob/main/assets/Custom-View-hinzufugen.webp"
          target="_blank"
          rel="noopener"
          title=${(0,n.kg)("editor.video_tutorial")}
          ><ha-icon icon="mdi:help-circle-outline"></ha-icon
        ></a>
      </div>

      <div id="custom-views-list">
        ${0===a.length?o.qy`<div class="empty-state">${(0,n.kg)("editor.no_custom_views")}</div>`:a.map((t,a)=>function(e,t,a){const i=void 0!==t.ref_dashboard,s=He(t._yaml_error,Boolean(t.yaml));return o.qy`
    <div class="custom-item" data-index=${a}>
      <div class="custom-item-header">
        <strong>${t.title||(0,n.kg)("editor.new_view")}</strong>
        <button class="btn-remove" @click=${()=>e._removeCustomView(a)}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
      <div class="custom-item-fields">
        <div class="custom-item-row">
          <input
            type="text"
            .value=${t.title||""}
            placeholder=${(0,n.kg)("editor.title_placeholder")}
            style="flex: 2;"
            @change=${t=>e._updateCustomViewField(a,"title",t.target.value)}
          />
          <input
            type="text"
            .value=${t.path||""}
            placeholder=${(0,n.kg)("editor.path_placeholder")}
            style="flex: 2;"
            @change=${t=>e._updateCustomViewField(a,"path",t.target.value)}
          />
          <input
            type="text"
            .value=${t.icon||""}
            placeholder="mdi:star"
            style="flex: 1;"
            @change=${t=>e._updateCustomViewField(a,"icon",t.target.value)}
          />
        </div>
        ${function(e,t,a){const i=function(e,t){if(!e._hass)return[];const a=[["home",(0,n.kg)("views.overview")]],o=(e,t,o)=>{e&&a.push([t,(0,n.kg)(o)])};o((0,$.v4)(e._config,"lights"),"lights","views.lights"),o((0,$.v4)(e._config,"covers"),"covers","views.covers"),o((0,$.v4)(e._config,"security"),"security","views.security"),o((0,$.v4)(e._config,"batteries"),"batteries","views.batteries"),o((0,$.v4)(e._config,"climate"),"climate","views.climate"),o(!0===e._config.show_cctv_view,"cctv","views.cctv"),o(!1!==e._config.show_maintenance_view,"maintenance","views.maintenance");const i=new Set(e._config.areas_display?.hidden||[]);for(const t of e._getSortedAreas()){if(i.has(t.area_id))continue;const o=e._config.room_visibility?.[t.area_id];o?.entity&&e._hass.states[o.entity]?.state!==o.state||a.push([t.area_id,t.name])}for(const[o,i]of(e._config.custom_views||[]).entries())o!==t&&(i.parsed_config||i.ref_dashboard&&i.ref_view)&&i.path&&i.title&&a.push([i.path,i.title]);return a}(e,a),s=!!t.after_view&&!i.some(([e])=>e===t.after_view);return o.qy`
    <div class="custom-item-row">
      <select
        style="flex: 1;"
        @change=${t=>e._updateCustomViewAfterView(a,t.target.value)}
      >
        <option value="" ?selected=${!t.after_view}>${(0,n.kg)("editor.custom_view_position_end")}</option>
        ${s?o.qy`<option value=${t.after_view||""} selected>
                &#x26A0; ${(0,n.kg)("editor.custom_view_position_after")} ${t.after_view}
              </option>`:o.s6}
        ${i.map(([e,a])=>o.qy`
            <option value=${e} ?selected=${t.after_view===e}>
              ${(0,n.kg)("editor.custom_view_position_after")} ${a}
            </option>
          `)}
      </select>
    </div>
  `}(e,t,a)}
        ${i?function(e,t,a){if(null===e._refDashboards)return e._loadRefDashboards(),o.qy`<div class="description">${(0,n.kg)("editor.ref_loading")}</div>`;if(0===e._refDashboards.length)return o.qy`<div class="custom-item-validation" style="color: var(--error-color);">
      ${(0,n.kg)("editor.ref_no_dashboards")}
    </div>`;const i=e._refDashboards.find(e=>e.url_path===t.ref_dashboard),s=!!t.ref_dashboard&&!i;return o.qy` <div class="custom-item-row">
      <select
        style="flex: 1;"
        @change=${t=>e._refDashboardChanged(a,t.target.value)}
      >
        <option value="" ?selected=${!t.ref_dashboard} disabled>${(0,n.kg)("editor.ref_select_dashboard")}</option>
        ${s?o.qy`<option value=${t.ref_dashboard||""} selected>${t.ref_dashboard}</option>`:o.s6}
        ${e._refDashboards.map(e=>o.qy` <option value=${e.url_path} ?selected=${e.url_path===t.ref_dashboard}>
              ${e.title}
            </option>`)}
      </select>
      <select
        style="flex: 1;"
        ?disabled=${!i}
        @change=${t=>e._refViewChanged(a,t.target.value)}
      >
        <option value="" ?selected=${!t.ref_view} disabled>${(0,n.kg)("editor.ref_select_view")}</option>
        ${(i?.views||[]).map(e=>{const a=e.path??String(e.index),i=`${e.title||`${(0,n.kg)("editor.ref_view_untitled")} ${e.index+1}`}${e.path?` (${e.path})`:""}`;return o.qy`<option value=${a} ?selected=${a===t.ref_view}>${i}</option>`})}
      </select>
    </div>
    <div class="custom-item-validation">
      ${s?o.qy`<span style="color: var(--error-color);">${(0,n.kg)("editor.ref_dashboard_missing")}</span>`:t.ref_dashboard&&t.ref_view?o.qy`<span style="color: var(--success-color, green);">${(0,n.kg)("editor.ref_valid")}</span>`:(0,n.kg)("editor.ref_incomplete")}
    </div>`}(e,t,a):o.qy`<textarea
                  rows="8"
                  placeholder=${(0,n.kg)("editor.yaml_placeholder")}
                  .value=${t.yaml||""}
                  style="width: 100%;"
                  @change=${t=>e._updateCustomViewYaml(a,t.target.value)}
                ></textarea>
                <div class="custom-item-validation">${s}</div>`}
      </div>
    </div>
  `}(e,t,a))}
      </div>

      <div class="custom-item-row" style="margin-top: 8px;">
        <button class="btn-primary" @click=${e._addCustomView}>
          ${(0,n.kg)("editor.add_custom_view")} <ha-icon icon="mdi:code-braces"></ha-icon>
        </button>
        <button class="btn-primary" @click=${e._addCustomRefView}>
          ${(0,n.kg)("editor.add_custom_view_ref")} <ha-icon icon="mdi:link-variant"></ha-icon>
        </button>
      </div>
      <div class="description">${(0,n.kg)("editor.custom_views_help")}</div>
      <div class="description">${(0,n.kg)("editor.custom_views_ref_help")}</div>
    </div>
  `}(e.customViewsHost,!0)}
      </div>
    </div>
  `}var Fe=a(6781);function Ne(e,t){return e.config[t]||[]}function Ye(e,t,a){e.update(e=>{a.length>0?e[t]=a:delete e[t]})}function Be(e,t,a){const o=Ne(e,t);o.includes(a)||Ye(e,t,[...o,a])}function Ue(e,t,a){e.entityListState.search[t]=a,e.requestUpdate()}function Ge(e){return e.target.closest(".entity-list-item")}function Qe(e,t){const{key:a}=t,i=Ne(e,a),s=new Map(e.entityOptions().map(e=>[e.entity_id,e])),r=t.withArea?new Map(e.sortedAreas().map(e=>[e.area_id,e.name])):new Map;return o.qy`
    <div id=${t.listId} class="entity-list-block" tabindex="-1">
      ${0===i.length?o.qy`<div class="empty-state">${t.emptyLabel}</div>`:o.qy`
              <div class="entity-list-container">
                ${i.map(i=>{const c=s.get(i),d=c?.area_id||c?.device_area_id;return o.qy`
                    <div
                      class="entity-list-item"
                      data-entity-id=${i}
                      draggable="true"
                      @dragstart=${t=>function(e,t){const a=Ge(t);a?(a.classList.add("dragging"),e.entityListState.draggedId=a.dataset.entityId||null,t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e.entityListState.draggedId||""))):t.preventDefault()}(e,t)}
                      @dragend=${t=>function(e,t){Ge(t)?.classList.remove("dragging"),e.entityListState.draggedId=null}(e,t)}
                      @dragover=${t=>function(e,t){t.preventDefault(),t.dataTransfer&&(t.dataTransfer.dropEffect="move");const a=t.currentTarget;a.dataset.entityId!==e.entityListState.draggedId&&a.classList.add("drag-over")}(e,t)}
                      @dragleave=${e=>e.currentTarget.classList.remove("drag-over")}
                      @drop=${t=>function(e,t,a){a.stopPropagation(),a.preventDefault();const o=a.currentTarget;o.classList.remove("drag-over");const i=e.entityListState.draggedId,s=o.dataset.entityId;if(!i||!s||i===s)return;const r=[...Ne(e,t)],n=r.indexOf(i),c=r.indexOf(s);-1!==n&&-1!==c&&(r.splice(n,1),r.splice(c,0,i),Ye(e,t,r))}(e,a,t)}
                    >
                      <span class="drag-icon"><ha-icon icon="mdi:drag"></ha-icon></span>
                      <span class="item-info">
                        <span class="item-name">${c?.name||i}</span>
                        <span class="item-entity-id">${i}</span>
                        ${t.withArea?o.qy`<span class="item-area"
                                ><ha-icon icon="mdi:map-marker-outline"></ha-icon>
                                ${d?r.get(d)||d:(0,n.kg)("editor.no_room")}</span
                              >`:o.s6}
                      </span>
                      <button
                        class="btn-remove"
                        aria-label=${(0,n.kg)("editor.remove_entity")}
                        @click=${()=>function(e,t,a){Ye(e,t,Ne(e,t).filter(e=>e!==a))}(e,a,i)}
                      >
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `})}
              </div>
            `}
    </div>

    ${Ze(e,t)}
  `}function Ze(e,t){const{key:a,accept:i}=t,s=new Set(Ne(e,a)),r=e=>!s.has(e.entity_id)&&(!t.withArea||!(!e.area_id&&!e.device_area_id))&&(!i||i(e.entity_id)),c=i?e.entityOptions().filter(r):void 0;if(c&&c.length<=40)return o.qy`
      <select
        class="entity-menu"
        aria-label=${(0,n.kg)("editor.select_entity")}
        ?disabled=${0===c.length}
        @change=${t=>{const o=t.target,i=o.value;o.value="",i&&Be(e,a,i)}}
      >
        <option value="">${(0,n.kg)(c.length>0?"editor.add_entity":"editor.no_more_entities")}</option>
        ${c.map(e=>o.qy`<option value=${e.entity_id}>${e.name}</option>`)}
      </select>
    `;const d=e.entityListState.search[a]??"",l=e.filterEntities(d,r);return o.qy`
    <div class="entity-search-picker">
      <input
        type="text"
        class="entity-search-input"
        placeholder=${(0,n.kg)("editor.select_entity")}
        aria-label=${(0,n.kg)("editor.select_entity")}
        .value=${d}
        @input=${t=>Ue(e,a,t.target.value)}
        @blur=${()=>{setTimeout(()=>Ue(e,a,""),200)}}
      />
      ${d.length>=2?o.qy`
              <div class="entity-search-results">
                ${l.length>0?l.map(t=>o.qy`
                          <div
                            class="entity-search-result"
                            @mousedown=${o=>{o.preventDefault(),Be(e,a,t.entity_id),Ue(e,a,"")}}
                          >
                            <span class="entity-search-name">${t.name}</span>
                            <span class="entity-search-id">${t.entity_id}</span>
                          </div>
                        `):o.qy`<div class="entity-search-no-results">${(0,n.kg)("editor.no_results")}</div>`}
              </div>
            `:o.s6}
    </div>
  `}const Je=[{name:"image",selector:{media:{accept:["image/*"],clearable:!0,image_upload:!0,hide_content_type:!0}}}];function Xe(e,t,a){const o=e.filter(e=>a||"Dashboard Strategy Soft"===e||e===t);return t&&!o.includes(t)&&o.push(t),o.sort((e,t)=>e.localeCompare(t))}function et(e,t){const a={...e._config};("string"==typeof t?""!==t:t)?a.background={...a.background||{},image:t}:delete a.background,e._fireConfigChanged(a)}function tt(e,t,a){if(!e._config.background?.image)return;const o={...e._config.background};"opacity"===t?"number"==typeof a&&a<100?o.opacity=a:delete o.opacity:"fixed"===a?o.attachment="fixed":delete o.attachment,e._fireConfigChanged({...e._config,background:o})}const at=["summaries","favorites","light_favorites","quick_actions","areas","areas_other","weather","energy","plants","agenda","todos","persons","vacuums","maintenance","media","timers","activity","waste","custom_cards","custom_sections"];function ot(e,t){return e?Object.keys(e.states).filter(t).map(t=>({entity_id:t,name:(0,c.mF)(t,e)})).sort((e,t)=>e.name.localeCompare(t.name)):[]}function it(e,t,a,o,i){return Me(a,(0,n.kg)(`editor.${t}`),e.config[t]||"",[{value:"",label:o},...i.map(e=>({value:e.entity_id,label:e.name}))],a=>e.update(e=>{a?e[t]=a:delete e[t]}))}function st(e){return it(e,"weather_entity","weather-entity",(0,n.kg)("editor.weather_entity_auto"),ot(e.hass,e=>e.startsWith("weather.")))}function rt(e,t,a){return o.qy`
    <div class="nested-title">${(0,n.kg)(`editor.${t}`)}</div>
    ${Qe(e,{key:t,listId:t.replace(/_/g,"-"),emptyLabel:(0,n.kg)(`editor.${t}_auto`),accept:a})}
  `}const nt=["danger","weather","rain_windows","waste","appliances"],ct={persons:{badge:"show_person_badges",badgeOn:!0,labelKey:"sections.persons"},media:{badge:"show_now_playing_badge",badgeOn:!1,labelKey:"sections.media"},maintenance:{badge:"show_updates_badge",badgeOn:!1,labelKey:"editor.placement_maintenance"}};function dt(e,t,a){const i=t.replace(/_/g,"-");return o.qy`
    <div class="form-row">
      <label for=${i} class="form-label">${a.label}</label>
      <input
        type="number"
        id=${i}
        min=${a.min}
        max=${a.max}
        .value=${String(e.config[t]??a.defaultValue)}
        style="width: 80px;"
        @change=${o=>{const i=parseInt(o.target.value,10);isNaN(i)||i<a.min||i>a.max||e.setOption(t,i,a.defaultValue)}}
      />
      ${a.unit}
    </div>
  `}function lt(e,t,a){e.update(e=>{void 0===a?delete e[t]:e[t]=a})}function _t(e,t,a){return t?o.s6:Te(e,a)}a(4535);const ht=new Map([["energy",{icon:"mdi:lightning-bolt",labelKey:"stacks.energy"}],["cameras",{icon:"mdi:cctv",labelKey:"stacks.cameras"}],["lights",{icon:"mdi:lightbulb",labelKey:"stacks.lights"}],["locks",{icon:"mdi:lock",labelKey:"stacks.locks"}],["climate",{icon:"mdi:thermostat",labelKey:"stacks.climate"}],["covers",{icon:"mdi:window-shutter",labelKey:"stacks.covers"}],["covers_window",{icon:"mdi:window-open-variant",labelKey:"stacks.covers_window"}],["media",{icon:"mdi:speaker",labelKey:"stacks.media"}],["scenes",{icon:"mdi:palette",labelKey:"stacks.scenes"}],["switches",{icon:"mdi:toggle-switch",labelKey:"stacks.switches"}],["helpers",{icon:"mdi:tune-variant",labelKey:"stacks.helpers"}],["sensors",{icon:"mdi:motion-sensor",labelKey:"stacks.sensors"}],["misc",{icon:"mdi:light-switch",labelKey:"stacks.misc"}],["room_pins",{icon:"mdi:pin",labelKey:"stacks.room_pins"}]]);function pt(e,t,a){const i=function(e,t){const a=new Set,o=t=>(e[t]?.length??0)>0;return o("lights")&&a.add("lights"),o("locks")&&a.add("locks"),(o("climate")||o("fan"))&&a.add("climate"),(o("covers")||o("covers_curtain"))&&a.add("covers"),o("covers_window")&&a.add("covers_window"),o("media_player")&&a.add("media"),(o("scenes")||o("automations")||o("scripts"))&&a.add("scenes"),o("switches")&&!0===t.show_switches_section_in_rooms&&a.add("switches"),o("helpers")&&!0===t.show_helpers_section_in_rooms&&a.add("helpers"),o("binary_sensors")&&!0===t.show_sensors_section_in_rooms&&a.add("sensors"),(o("vacuum")||o("switches")&&!0!==t.show_switches_section_in_rooms||o("humidifier")||o("valve")||o("water_heater"))&&a.add("misc"),o("energy")&&a.add("energy"),!1!==t.show_cameras_in_rooms&&a.add("cameras"),a.add("room_pins"),a}(a.groupedEntities,e._config);return function(e){const{areaId:t,order:a,visible:i}=e,s=a.filter(e=>i.has(e)),r=a.filter(e=>!i.has(e));return o.qy`
    <div class="entity-group" data-group="stack_order">
      <div class="entity-group-header">
        <ha-icon icon="mdi:sort"></ha-icon>
        <span class="group-name">${(0,n.kg)("editor.stack_order")}</span>
      </div>
      <div class="entity-list">
        <div class="description">${(0,n.kg)("editor.stack_order_desc")}</div>
        <div class="section-order-list" data-area-id=${t}>
          ${s.map((a,i)=>{const r=ht.get(a);return r?o.qy`
              <div
                class="section-order-item"
                data-area-id=${t}
                data-stack-key=${a}
                draggable="true"
                @dragstart=${e.onDragStart}
                @dragend=${e.onDragEnd}
                @dragover=${e.onDragOver}
                @dragleave=${e.onDragLeave}
                @drop=${e.onDrop}
              >
                <span class="drag-handle" draggable="true"><ha-icon icon="mdi:drag"></ha-icon></span>
                <ha-icon class="section-icon" icon=${r.icon}></ha-icon>
                <span class="section-label">${(0,n.kg)(r.labelKey)}</span>
                <button
                  type="button"
                  class="stack-move-button"
                  aria-label=${`${(0,n.kg)(r.labelKey)}: ${(0,n.kg)("editor.move_up")}`}
                  title=${(0,n.kg)("editor.move_up")}
                  ?disabled=${0===i}
                  @click=${()=>e.onMove(a,-1)}
                >
                  <ha-icon icon="mdi:chevron-up"></ha-icon>
                </button>
                <button
                  type="button"
                  class="stack-move-button"
                  aria-label=${`${(0,n.kg)(r.labelKey)}: ${(0,n.kg)("editor.move_down")}`}
                  title=${(0,n.kg)("editor.move_down")}
                  ?disabled=${i===s.length-1}
                  @click=${()=>e.onMove(a,1)}
                >
                  <ha-icon icon="mdi:chevron-down"></ha-icon>
                </button>
              </div>
            `:o.s6})}
        </div>
        ${r.length>0?o.qy`<div class="section-order-compact">
                <div class="compact-title">${(0,n.kg)("editor.stack_order_inactive")}</div>
                <div class="compact-chip-list">
                  ${r.map(e=>{const t=ht.get(e);return t?o.qy`<span class="compact-chip"
                          ><ha-icon icon=${t.icon}></ha-icon>${(0,n.kg)(t.labelKey)}</span
                        >`:o.s6})}
                </div>
              </div>`:o.s6}
      </div>
    </div>
  `}({areaId:t,order:e._getStacksOrder(t),visible:i,onMove:(a,o)=>{const s=e._getStacksOrder(t),r=function(e,t,a,o){const i=e.filter(e=>t.has(e)),s=i.indexOf(a),r=i[s+o];if(s<0||!r)return e;const n=[...e],c=n.indexOf(a),d=n.indexOf(r);return[n[c],n[d]]=[n[d],n[c]],n}(s,i,a,o);r!==s&&e._updateStacksOrder(t,r)},...e.stackDragSort})}function ut(e,t,a){const{groupedEntities:i,hiddenEntities:s,badgeCandidates:r,additionalBadges:d,availableEntities:l,defaultShowNames:_,namesVisible:h,namesHidden:p}=a,u=e._hass,m=[{key:"ups",label:(0,n.kg)("stacks.ups"),icon:"mdi:power-plug-battery"},{key:"lights",label:(0,n.kg)("editor.domain_lights"),icon:"mdi:lightbulb"},{key:"climate",label:(0,n.kg)("editor.domain_climate"),icon:"mdi:thermostat"},{key:"covers",label:(0,n.kg)("editor.domain_covers"),icon:"mdi:window-shutter"},{key:"covers_curtain",label:(0,n.kg)("editor.domain_covers_curtain"),icon:"mdi:curtains"},{key:"covers_window",label:(0,n.kg)("editor.domain_covers_window"),icon:"mdi:window-open-variant"},{key:"media_player",label:(0,n.kg)("editor.domain_media_player"),icon:"mdi:speaker"},{key:"scenes",label:(0,n.kg)("editor.domain_scenes"),icon:"mdi:palette"},{key:"vacuum",label:(0,n.kg)("editor.domain_vacuum"),icon:"mdi:robot-vacuum"},{key:"fan",label:(0,n.kg)("editor.domain_fan"),icon:"mdi:fan"},{key:"switches",label:(0,n.kg)("editor.domain_switches"),icon:"mdi:light-switch"},{key:"locks",label:(0,n.kg)("editor.domain_locks"),icon:"mdi:lock"},{key:"energy",label:(0,n.kg)("stacks.energy"),icon:"mdi:lightning-bolt"},...!0===e._config.show_helpers_section_in_rooms?[{key:"helpers",label:(0,n.kg)("stacks.helpers"),icon:"mdi:tune-variant"}]:[],...!0===e._config.show_sensors_section_in_rooms?[{key:"binary_sensors",label:(0,n.kg)("stacks.sensors"),icon:"mdi:motion-sensor"}]:[]],g=m.some(e=>(i[e.key]?.length??0)>0),y=(r?.length??0)>0||(d?.length??0)>0,v=[],b=new Set,f=e=>{if(!e||b.has(e))return;b.add(e);const t=(0,c.mF)(e,u);v.push({entity_id:e,name:t})};for(const e of m)for(const t of i[e.key]||[])f(t);for(const e of r||[])f(e);for(const e of d||[])f(e);for(const e of l||[])f(e.entity_id);v.sort((e,t)=>e.name.localeCompare(t.name));const w=function(e,t,a){const i=e._getAreaCustomCards(t);return o.qy`
    <div class="area-custom-cards">
      <div class="area-custom-cards-header">
        <ha-icon icon="mdi:card-plus-outline"></ha-icon>
        <span class="group-name">${(0,n.kg)("editor.area_custom_cards_title")}</span>
      </div>
      <div class="description">${(0,n.kg)("editor.area_custom_cards_help")}</div>
      ${0===i.length?o.s6:i.map((i,s)=>function(e,t,a,i,s){const r=a.mode||"yaml",c=a.position||"bottom",d=He(a._yaml_error,Boolean(a.yaml));return o.qy`
    <div class="custom-item" data-index=${i}>
      <div class="custom-item-header">
        <strong>${me(a,(0,n.kg)("editor.area_custom_card_new"))}</strong>
        <button class="btn-remove" @click=${()=>e._removeAreaCustomCard(t,i)}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
      <div class="custom-item-fields">
        <label>${(0,n.kg)("editor.card_editor_title_label")}</label>
        <input
          type="text"
          .value=${a.editor_title||""}
          placeholder=${(0,n.kg)("editor.card_editor_title_placeholder")}
          @change=${a=>e._updateAreaCustomCardField(t,i,"editor_title",a.target.value)}
        />
        <div class="description">${(0,n.kg)("editor.card_editor_title_help")}</div>
        <label>${(0,n.kg)("editor.card_dashboard_title_label")}</label>
        <input
          type="text"
          .value=${a.title||""}
          placeholder=${(0,n.kg)("editor.card_title_placeholder")}
          @change=${a=>e._updateAreaCustomCardField(t,i,"title",a.target.value)}
        />
        <div class="custom-card-target">
          <label>${(0,n.kg)("editor.area_custom_card_position")}:</label>
          <select
            @change=${a=>e._updateAreaCustomCardField(t,i,"position",a.target.value)}
          >
            <option value="top" ?selected=${"top"===c}>
              ${(0,n.kg)("editor.area_custom_card_position_top")}
            </option>
            <option value="bottom" ?selected=${"bottom"===c}>
              ${(0,n.kg)("editor.area_custom_card_position_bottom")}
            </option>
          </select>
        </div>
        <div class="custom-card-target">
          <label>${(0,n.kg)("editor.area_custom_card_mode")}:</label>
          <select
            @change=${a=>e._updateAreaCustomCardField(t,i,"mode",a.target.value)}
          >
            <option value="yaml" ?selected=${"yaml"===r}>${(0,n.kg)("editor.area_custom_card_mode_yaml")}</option>
            <option value="tile" ?selected=${"tile"===r}>${(0,n.kg)("editor.area_custom_card_mode_tile")}</option>
            <option value="section" ?selected=${"section"===r}>
              ${(0,n.kg)("editor.area_custom_card_mode_section")}
            </option>
          </select>
        </div>
        ${"tile"===r?o.qy`
                <div class="custom-card-target">
                  <label>${(0,n.kg)("editor.area_custom_card_entity")}:</label>
                  <select
                    @change=${a=>e._updateAreaCustomCardField(t,i,"entity",a.target.value)}
                  >
                    <option value="">${(0,n.kg)("editor.area_custom_card_entity_select")}</option>
                    ${s.map(e=>o.qy`
                        <option value=${e.entity_id} ?selected=${a.entity===e.entity_id}>
                          ${e.name} (${e.entity_id})
                        </option>
                      `)}
                  </select>
                </div>
              `:o.qy`
                <textarea
                  rows="6"
                  placeholder=${(0,n.kg)("editor.yaml_placeholder")}
                  .value=${a.yaml||""}
                  style="width: 100%;"
                  @change=${a=>e._updateAreaCustomCardYaml(t,i,a.target.value)}
                ></textarea>
                <button
                  class="btn-primary"
                  style="margin-top: 6px;"
                  @click=${()=>e._openCardEditorForAreaCustomCard(t,i)}
                >
                  ${(0,n.kg)("editor.edit_card_with_ha_editor")}
                </button>
                <div class="custom-item-validation">${d}</div>
              `}
      </div>
    </div>
  `}(e,t,i,s,a))}
      <div class="area-custom-card-actions">
        <button class="btn-primary" @click=${()=>e._addAreaCustomCard(t)}>
          ${(0,n.kg)("editor.area_custom_card_add_yaml")}
        </button>
        <button class="btn-primary" @click=${()=>e._openCardPickerForAreaCustomCard(t)}>
          ${(0,n.kg)("editor.area_custom_card_add_picker")}
        </button>
      </div>
    </div>
  `}(e.cards,t,v);if(!g&&!y)return o.qy`
      <div class="empty-state">${(0,n.kg)("editor.no_entities_in_area")}</div>
      ${pt(e,t,a)} ${w}
    `;const k=e._expandedGroups.get(t)||new Set;return o.qy`
    <div class="entity-groups">
      ${m.map(a=>{const r=i[a.key];if(!r||0===r.length)return o.s6;const n=s[a.key]||[],d=r.every(e=>n.includes(e)),l=r.some(e=>n.includes(e))&&!d,_=k.has(a.key);return o.qy`
          <div class="entity-group" data-group=${a.key}>
            <div class="entity-group-header" @click=${()=>e._toggleGroupExpand(t,a.key)}>
              <input
                type="checkbox"
                class="group-checkbox"
                data-area-id=${t}
                data-group=${a.key}
                ?checked=${!d}
                .indeterminate=${l}
                @click=${e=>e.stopPropagation()}
                @change=${o=>{o.stopPropagation();const i=o.target.checked;e._groupVisibilityChanged(t,a.key,i,r)}}
              />
              <ha-icon icon=${a.icon}></ha-icon>
              <span class="group-name">${a.label}</span>
              <span class="entity-count">${r.length}</span>
              <button
                class="expand-button-small ${_?"expanded":""}"
                @click=${o=>{o.stopPropagation(),e._toggleGroupExpand(t,a.key)}}
              >
                <ha-icon class="expand-icon-small" icon="mdi:chevron-right"></ha-icon>
              </button>
            </div>
            ${_?o.qy`
                    <div class="entity-list" data-area-id=${t} data-group=${a.key}>
                      ${r.map(i=>{const s=(0,c.mF)(i,u),r=n.includes(i);return o.qy`
                          <div class="entity-item">
                            <input
                              type="checkbox"
                              class="entity-checkbox"
                              ?checked=${!r}
                              @change=${o=>e._entityVisibilityChanged(t,a.key,i,o.target.checked)}
                            />
                            <span class="entity-name">${s}</span>
                            <span class="entity-id">${i}</span>
                          </div>
                        `})}
                    </div>
                  `:o.s6}
          </div>
        `})}
      ${y?function(e,t,a,i,s,r,d,l,_,h){const p=e._hass,u=a.length+i.length;if(0===u)return o.qy``;const m=r.badges||[],g=a.length>0&&a.every(e=>m.includes(e)),y=a.some(e=>m.includes(e))&&!g,v=new Set(l||[]),b=new Set(_||[]),f=e=>(0,A.LN)(e,d.has(e),v,b),w=h.has("badges");return o.qy`
    <div class="entity-group" data-group="badges">
      <div class="entity-group-header" @click=${()=>e._toggleGroupExpand(t,"badges")}>
        <input
          type="checkbox"
          class="group-checkbox"
          data-area-id=${t}
          data-group="badges"
          ?checked=${!g}
          .indeterminate=${y}
          @click=${e=>e.stopPropagation()}
          @change=${o=>{o.stopPropagation();const i=o.target.checked;e._groupVisibilityChanged(t,"badges",i,a)}}
        />
        <ha-icon icon="mdi:checkbox-multiple-blank-circle"></ha-icon>
        <span class="group-name">${(0,n.kg)("editor.domain_badges")}</span>
        <span class="entity-count">${u}</span>
        <button
          class="expand-button-small ${w?"expanded":""}"
          @click=${a=>{a.stopPropagation(),e._toggleGroupExpand(t,"badges")}}
        >
          <ha-icon class="expand-icon-small" icon="mdi:chevron-right"></ha-icon>
        </button>
      </div>
      ${w?o.qy`
              <div class="entity-list" data-area-id=${t} data-group="badges">
                ${a.map(a=>{const i=(0,c.mF)(a,p),s=m.includes(a),r=f(a);return o.qy`
                    <div class="entity-item">
                      <input
                        type="checkbox"
                        class="entity-checkbox"
                        ?checked=${!s}
                        @change=${o=>e._entityVisibilityChanged(t,"badges",a,o.target.checked)}
                      />
                      <span class="entity-name">${i}</span>
                      <input
                        type="checkbox"
                        class="badge-name-checkbox"
                        ?checked=${r}
                        title=${(0,n.kg)("editor.badges_show_name")}
                        @change=${o=>e._badgeShowNameChanged(t,a,o.target.checked)}
                      />
                      <span class="badge-name-label">${(0,n.kg)("editor.badges_name_short")}</span>
                      <span class="entity-id">${a}</span>
                    </div>
                  `})}
                ${i.length>0?o.qy`
                        <div class="badge-separator">${(0,n.kg)("editor.badges_additional")}</div>
                        ${i.map(a=>{const i=(0,c.mF)(a,p),s=f(a);return o.qy`
                            <div class="entity-item badge-additional-item">
                              <span class="entity-name">${i}</span>
                              <input
                                type="checkbox"
                                class="badge-name-checkbox"
                                ?checked=${s}
                                title=${(0,n.kg)("editor.badges_show_name")}
                                @change=${o=>e._badgeShowNameChanged(t,a,o.target.checked)}
                              />
                              <span class="badge-name-label">${(0,n.kg)("editor.badges_name_short")}</span>
                              <span class="entity-id">${a}</span>
                              <button
                                class="badge-remove-btn"
                                title=${(0,n.kg)("editor.badges_remove")}
                                @click=${()=>e._badgeAdditionalChanged(t,a,!1)}
                              >
                                <ha-icon icon="mdi:close"></ha-icon>
                              </button>
                            </div>
                          `})}
                      `:o.s6}
                ${s.length>0?o.qy`
                        <div class="badge-add-section">
                          <select class="badge-entity-picker" data-area-id=${t}>
                            <option value="">${(0,n.kg)("editor.badges_select_entity")}</option>
                            ${s.map(e=>o.qy` <option value=${e.entity_id}>${e.name} (${e.entity_id})</option> `)}
                          </select>
                          <button class="badge-add-button" @click=${a=>e._addBadgeFromPicker(a,t)}>
                            ${(0,n.kg)("editor.badges_add")}
                          </button>
                        </div>
                      `:o.s6}
              </div>
            `:o.s6}
    </div>
  `}(e,t,r,d,l,s,_,h,p,k):o.s6}
      ${pt(e,t,a)}
    </div>
    ${w}
  `}function mt(e,t,a){return o.qy`
    <div class="section">
      <div class="description">${(0,n.kg)("editor.area_entity_settings_desc")}</div>
      <div class="area-list" id="area-list">
        ${function(e,t,a,i,s){if(0===t.length)return o.qy`<div class="empty-state">${(0,n.kg)("editor.no_areas")}</div>`;const r=new Map(ie(t,i).map((e,t)=>[e,t]));return[...t].sort((e,t)=>(r.get(e.area_id)??0)-(r.get(t.area_id)??0)).map(t=>{const i=a.includes(t.area_id),r=e._expandedAreas.has(t.area_id),c=e._areaEntitiesCache.get(t.area_id),d=s.includes(t.area_id);return o.qy`
      <div
        class="area-item"
        data-area-id=${t.area_id}
        draggable="true"
        @dragstart=${e.areaDragSort.onDragStart}
        @dragend=${e.areaDragSort.onDragEnd}
        @dragover=${e.areaDragSort.onDragOver}
        @dragleave=${e.areaDragSort.onDragLeave}
        @drop=${e.areaDragSort.onDrop}
      >
        <div class="area-header">
          <span class="drag-handle" draggable="true"><ha-icon icon="mdi:drag"></ha-icon></span>
          <input
            type="checkbox"
            class="area-checkbox"
            data-area-id=${t.area_id}
            ?checked=${!i}
            @change=${a=>e._areaVisibilityChanged(t.area_id,a.target.checked)}
          />
          ${t.icon?o.qy`<ha-icon class="area-icon" icon=${t.icon}></ha-icon>`:o.s6}
          <span class="area-name">${t.name}</span>
          ${e._config.areas_options?.[t.area_id]?.view_override?.yaml?o.qy`<button
                  type="button"
                  class="tag-button"
                  title=${(0,n.kg)("editor.override_active_help")}
                  @click=${()=>{e.openLocation(`areas_options.${t.area_id}.view_override`)}}
                >
                  ${(0,n.kg)("editor.override_active")}
                </button>`:o.s6}
          <button
            class="nav-pin-button ${d?"pinned":""}"
            title="${(0,n.kg)("editor.area_pin_nav")}"
            ?disabled=${i}
            @click=${a=>{a.stopPropagation(),e._areaNavPinChanged(t.area_id,!d)}}
          >
            <ha-icon icon="${d?"mdi:pin":"mdi:pin-outline"}"></ha-icon>
          </button>
          <button
            class="expand-button ${r?"expanded":""}"
            data-area-id=${t.area_id}
            @click=${a=>e._toggleAreaExpand(a,t.area_id)}
          >
            <ha-icon class="expand-icon" icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>
        ${r?o.qy`
                <div class="area-content" data-area-id=${t.area_id}>
                  ${function(e,t){const a=e._config.areas_options?.[t.area_id]?.display_type??"";return o.qy`
    <div class="form-row">
      <label for="area-display-type-${t.area_id}" class="form-label"
        >${(0,n.kg)("editor.area_display_type_override")}</label
      >
      <select
        id="area-display-type-${t.area_id}"
        .value=${a}
        @change=${a=>e._areaDisplayTypeOverrideChanged(t.area_id,a.target.value)}
      >
        <option value="">${(0,n.kg)("editor.area_display_type_inherit")}</option>
        <option value="compact">${(0,n.kg)("editor.area_display_type_compact")}</option>
        <option value="picture">${(0,n.kg)("editor.area_display_type_picture")}</option>
      </select>
    </div>
    ${t.picture?o.s6:o.qy`<div class="description">${(0,n.kg)("editor.area_display_type_no_picture")}</div>`}
  `}(e,t)} ${function(e,t){const a=e._config.areas_options?.[t]?.camera_streams;return o.qy`
    <div class="custom-item" style="margin-bottom: 10px;">
      <div class="custom-item-header">
        <strong>${(0,n.kg)("editor.area_camera_streams_title")}</strong>
      </div>
      <div class="description">${(0,n.kg)("editor.area_camera_streams_help")}</div>
      <textarea
        rows="3"
        placeholder="kinderzimmer | Kinderzimmer"
        .value=${function(e){return(e??[]).map(e=>{const t=D(e),a="object"==typeof e&&"string"==typeof e?.name?e.name.trim():"";return a&&a!==t?`${t} | ${a}`:t}).filter(Boolean).join("\n")}(a)}
        style="width: 100%;"
        @change=${a=>{const o=function(e,t,a){return T(e,t,e=>{const t=function(e,t){const a=new Map((t??[]).map(e=>[D(e),e])),o=new Set,i=[];for(const t of e.split(/\r?\n/)){const e=t.indexOf("|"),s=(e>=0?t.slice(0,e):t).trim(),r=e>=0?t.slice(e+1).trim():"";if(!s||o.has(s))continue;o.add(s);const n=a.get(s),c=n&&"object"==typeof n?{...n}:{url:s};r?c.name=r:delete c.name,i.push(1===Object.keys(c).length?s:c)}return i}(a,e.camera_streams);return t.length>0?e.camera_streams=t:delete e.camera_streams,e})}(e._config,t,a.target.value);e._applyConfig(o)}}
      >
      </textarea>
    </div>
  `}(e,t.area_id)}
                  ${function(e,t){const a=e._config.areas_options?.[t]?.view_override,i=He(a?._yaml_error,Boolean(a?.parsed_config));return o.qy`
    <div class="custom-item" style="margin-bottom: 0;">
      <div class="custom-item-header">
        <strong>${(0,n.kg)("editor.area_view_override_title")}</strong>
        ${a?.yaml?o.qy`
                <button
                  class="btn-remove"
                  title=${(0,n.kg)("editor.area_view_override_remove")}
                  @click=${()=>gt(e,t,"")}
                >
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              `:o.s6}
      </div>
      <div class="description">${(0,n.kg)("editor.area_view_override_help")}</div>
      <textarea
        rows="12"
        placeholder="type: sections&#10;sections:&#10;  - type: grid&#10;    cards: []"
        .value=${a?.yaml||""}
        style="width: 100%;"
        @change=${a=>gt(e,t,a.target.value)}
      >
      </textarea>
      <div class="custom-item-validation">${i}</div>
    </div>
  `}(e,t.area_id)}
                  ${c?ut(e,t.area_id,c):o.qy`<div class="loading-placeholder">${(0,n.kg)("editor.loading_entities")}</div>`}
                </div>
              `:o.s6}
      </div>
    `})}(e,t,a?.hidden||[],a?.order||[],a?.nav_items||[])}
      </div>
    </div>
  `}function gt(e,t,a){f(()=>{const o={...e._config.areas_options?.[t]||{}};if(a.trim()){const e=k(a,(0,n.kg)("editor.area_view_override_object_error")),t=e.parsed_config,i=t&&!Array.isArray(t);o.view_override={yaml:a,parsed_config:i?t:void 0,_yaml_error:i?e._yaml_error:e._yaml_error||(0,n.kg)("editor.area_view_override_object_error")}}else delete o.view_override;const i={...e._config.areas_options};0===Object.keys(o).length?delete i[t]:i[t]=o;const s={...e._config};0===Object.keys(i).length?delete s.areas_options:s.areas_options=i,e._applyConfig(s)})}const yt={simple:{show_house_status:!0,show_alerts_section:!0},full:{show_house_status:!0,show_alerts_section:!0,show_climate_summary:!0,show_maintenance_tile:!0,show_agenda_section:!0,show_todos_section:!0,show_waste_section:!0,show_media_section:!0,show_timers_section:!0,show_vacuums_section:!0,show_plants_section:!0,show_energy_view:!0,show_locks_in_rooms:!0,show_helpers_section_in_rooms:!0,show_sensors_section_in_rooms:!0,show_switches_section_in_rooms:!0,show_vacuums_section_in_rooms:!0,show_window_contacts_in_rooms:!0,show_door_contacts_in_rooms:!0}};function vt(e){return Object.entries(e).filter(([e,t])=>"type"!==e&&void 0!==t)}function bt(e){const t=vt(e);return 0===t.length?"none":["simple","full"].find(e=>{const a=new Map(vt(yt[e]));return a.size===t.length&&t.every(([e,t])=>a.get(e)===t)})??null}const ft={simple:"mdi:home-outline",full:"mdi:view-dashboard-outline"};var wt=a(1241),kt=a(8778);function xt(e,t,a){const o=se((0,kt.z2)(e.config),e=>e,t,a);o&&e.setOption("status_tile_order",o,void 0)}const $t=new WeakMap;function Ct(e,t=function(e=globalThis.customElements){return Boolean(e?.get("ha-input"))}()){const a=t=>e.onChange(function(e){const t=e.target;return"string"==typeof t?.value?t.value:""}(t));return t?o.qy`<ha-input
      .value=${e.value}
      label=${e.label}
      hint=${e.hint??o.s6}
      @change=${a}
    ></ha-input>`:o.qy`<ha-textfield
    .value=${e.value}
    label=${e.label}
    helper=${e.hint??o.s6}
    @change=${a}
  ></ha-textfield>`}function St(e,t,a,o){const i={...e._config.room_visibility||{}},s={entity:i[t]?.entity||"",state:i[t]?.state||"",[a]:o.trim()};s.entity||s.state?i[t]=s:delete i[t];const r={...e._config};Object.keys(i).length>0?r.room_visibility=i:delete r.room_visibility,e._fireConfigChanged(r)}function At(e){return o.qy`<div class="section">${function(e){if(!e._hass)return o.qy``;const t=Object.entries(e._hass.states).filter(([e,t])=>e.startsWith("person.")&&"string"==typeof t.attributes.user_id).map(([e,t])=>({id:t.attributes.user_id,name:String(t.attributes.friendly_name||e)})).sort((e,t)=>e.name.localeCompare(t.name));if(0===t.length)return o.qy``;const a=[["home",(0,n.kg)("views.overview")],...(0,$.v4)(e._config,"lights")?[["lights",(0,n.kg)("views.lights")]]:[],...(0,$.v4)(e._config,"covers")?[["covers",(0,n.kg)("views.covers")]]:[],...(0,$.v4)(e._config,"security")?[["security",(0,n.kg)("views.security")]]:[],...(0,$.v4)(e._config,"batteries")?[["batteries",(0,n.kg)("views.batteries")]]:[],...(0,$.v4)(e._config,"climate")?[["climate",(0,n.kg)("views.climate")]]:[],...!0===e._config.show_energy_view?[["energy",(0,n.kg)("views.energy")]]:[],...!0===e._config.show_cctv_view?[["cctv",(0,n.kg)("views.cctv")]]:[],...!0===e._config.show_maintenance_view?[["maintenance",(0,n.kg)("views.maintenance")]]:[],...Object.values(e._hass.areas).map(e=>[e.area_id,e.name]),...(e._config.custom_views||[]).filter(e=>(e.parsed_config||e.ref_dashboard&&e.ref_view)&&e.path&&e.title).map(e=>[e.path,e.title])],i=Pe.OH.filter(t=>!(0,Pe.PM)(t.key,e._config)).map(e=>[e.key,(0,n.kg)(e.labelKey)]);for(const t of e._config.custom_sections||[])t.id&&i.push([t.id,t.title||t.id]);const s=(a,i)=>i.map(([i,s])=>{const r="view"===a?e._config.view_visible_users:e._config.section_visible_users,n=Object.prototype.hasOwnProperty.call(r||{},i)?r?.[i]||[]:t.map(e=>e.id);return o.qy`<div class="option-group">
        <div class="option-group-title">${s}</div>
        ${t.map(o=>e._renderCheckbox(`${a}-${i}-${o.id}`,o.name,n.includes(o.id),s=>function(e,t,a,o,i,s){const r={...("view"===t?e._config.view_visible_users:e._config.section_visible_users)||{}},n=new Set(Object.prototype.hasOwnProperty.call(r,a)?r[a]:i);s?n.add(o):n.delete(o),i.every(e=>n.has(e))&&[...n].every(e=>i.includes(e))?delete r[a]:r[a]=[...n];const c={...e._config};"view"===t?Object.keys(r).length?c.view_visible_users=r:delete c.view_visible_users:Object.keys(r).length?c.section_visible_users=r:delete c.section_visible_users,e._fireConfigChanged(c)}(e,a,i,o.id,t.map(e=>e.id),s)))}
      </div>`});return o.qy`<details class="more-options">
    <summary>${(0,n.kg)("editor.user_visibility")}</summary>
    <div class="description">${(0,n.kg)("editor.user_visibility_warning")}</div>
    <div class="description" style="margin-left: 0; color: var(--warning-color, #ffa600);">
      ${(0,n.kg)("editor.user_visibility_no_person_warning")}
    </div>
    <div class="option-group-title">${(0,n.kg)("editor.user_visibility_views")}</div>
    ${s("view",a)}
    <div class="option-group-title">${(0,n.kg)("editor.user_visibility_sections")}</div>
    ${s("section",i)}
  </details>`}(e)} ${function(e){return e._hass?o.qy`<details class="more-options">
    <summary>${(0,n.kg)("editor.room_visibility")}</summary>
    <div class="description">${(0,n.kg)("editor.room_visibility_desc")}</div>
    ${e._getSortedAreas().map(t=>{const a=e._config.room_visibility?.[t.area_id];return o.qy`<div class="option-group">
        <div class="option-group-title">${t.name}</div>
        <div class="form-row">
          ${Ct({label:(0,n.kg)("editor.room_visibility_entity"),value:a?.entity||"",onChange:a=>St(e,t.area_id,"entity",a)})}
          ${Ct({label:(0,n.kg)("editor.room_visibility_state"),value:a?.state||"",onChange:a=>St(e,t.area_id,"state",a)})}
        </div>
      </div>`})}
  </details>`:o.qy``}(e)}</div>`}var Ot=a(3294);const qt="dashboard-strategy-editor-expanded-panels";function Kt(e){try{window.localStorage.setItem(qt,JSON.stringify([...e]))}catch{}}class Lt extends o.WF{constructor(){super(...arguments),this._hass=null,this._isUpdatingConfig=!1,this._config={},this._entityListState={search:{},draggedId:null},this._expandedPanels=function(){try{const e=window.localStorage.getItem(qt);if(!e)return new Set;const t=JSON.parse(e);if(Array.isArray(t))return new Set(t.filter(e=>"string"==typeof e))}catch{}return new Set}(),this._diagnosticsChecked=!1,this._optionSearch="",this._showAllThemes=!1,this._activeGroup="start",this._showChangedOnly=!1,this._diagnostics=new P,this._openingMeasured=!1,this._entityOptions=new Le(this._diagnostics),this.cardPicker=new J(this),this.customViews=new te(this),this.customContent=new ee(this,this.customViews,this.cardPicker),this.weatherStart=new fe(this,this.customContent,this.cardPicker),this.rooms=new ne(this,new X(this,this.cardPicker),()=>this.weatherStart.invalidateOptions(),e=>this._openDiagnosticLocation(e)),this._sortedAreasCache=null,this._optionSearchHost=this._createOptionSearchHost(),this._optionPanelHost=this.createOptionPanelHost()}connectedCallback(){super.connectedCallback(),(0,r.sX)("editor-open"),this._openingMeasured=!1,this._unsubscribeLanguage=(0,n.P)(()=>this.requestUpdate()),y().catch(()=>{})}disconnectedCallback(){this._unsubscribeLanguage?.(),this._unsubscribeLanguage=void 0,super.disconnectedCallback()}set hass(e){const t=this._hass;this._hass=e,t&&t.language===e.language&&t.locale===e.locale||(0,n.rI)(e),!t||t.entities===e.entities&&t.devices===e.devices&&t.language===e.language&&t.locale===e.locale||this._entityOptions.invalidate(),!t||t.areas===e.areas&&t.floors===e.floors||(this.weatherStart.invalidateOptions(),this._sortedAreasCache=null),t&&(0,s.Gp)(t,e)&&this.rooms.reloadExpanded(),this.cardPicker.updateHass(e),((0,s.Gp)(t??void 0,e)||this._expandedPanels.has("diagnostics"))&&this.requestUpdate()}setConfig(e){this._isUpdatingConfig||(e=(0,u.l)(e),this._config.areas_display?.hidden===e.areas_display?.hidden&&this._config.areas_display?.order===e.areas_display?.order&&this._config.areas_display?.nav_items===e.areas_display?.nav_items||this.weatherStart.invalidateOptions(),this._config=e,this._entityOptions.invalidate())}_getSortedAreas(){if(!this._hass)return[];if(this._sortedAreasCache?.areas===this._hass.areas)return this._sortedAreasCache.options;const e=Object.values(this._hass.areas).sort((e,t)=>e.name.localeCompare(t.name));return this._sortedAreasCache={areas:this._hass.areas,options:e},e}_getNormalizedAreasDisplay(){return this._hass?(0,c.KA)(Object.values(this._hass.areas),this._config.areas_display):this._config.areas_display}render(){if(!this._hass)return o.s6;const e=""!==this._optionSearch.trim()||this._showChangedOnly;return o.qy`
      <div class="card-config">
        ${function(e){const t=e.query.trim(),a=""!==t||e.changedOnly,i=a?function(e,t,a){const o=We(t).split(/\s+/).filter(Boolean);if(!o.length&&!a)return[];const i=[];for(const t of function(e){const t=[];for(const[a,o]of Object.entries(_)){const i=ze[a];t.push({key:a,label:Ie(o.labelKey),description:Ie(`${o.labelKey}_desc`),panel:i,panelLabel:i?_e(i).label:"",changed:Ee(e,a)})}for(const{key:a,labelKey:o,panel:i}of Ve)t.push({key:a,label:Ie(o),description:"",panel:i,panelLabel:_e(i).label,changed:Ee(e,a)});for(const{labelKey:a,toggle:o}of Pe.OH)o&&t.push({key:o.flag,label:Ie(a),description:"",panel:"overviewSections",panelLabel:_e("overviewSections").label,changed:void 0!==e[o.flag]&&e[o.flag]!==o.defaultOn});return t}(e)){if(a&&!t.changed)continue;const e=We(t.label),s=We(t.key),r=t.panel?_e(t.panel).description:"",n=We(`${t.label} ${t.key} ${t.description} ${t.panelLabel}`),c=`${n} ${We(r??"")}`;o.every(e=>c.includes(e))&&i.push({entry:t,direct:o.every(e=>n.includes(e)),score:o.reduce((t,a)=>t+(e.includes(a)?2:s.includes(a)?1:0),0)})}const s=i.filter(e=>e.direct);return(s.length>0?s:i).sort((e,t)=>t.score-e.score||e.entry.label.localeCompare(t.entry.label)).map(({entry:e})=>e)}(e.config,t,e.changedOnly):[];return o.qy`<section class="option-search" aria-label=${(0,n.kg)("editor.search_options")}>
    <ha-icon class="option-search-icon" icon="mdi:magnify"></ha-icon>
    <input
      type="search"
      class="option-search-input"
      .value=${e.query}
      placeholder=${(0,n.kg)("editor.search_options_placeholder")}
      aria-label=${(0,n.kg)("editor.search_options")}
      @input=${t=>{e.setQuery(t.target.value)}}
    />
    <button
      type="button"
      id="option-search-changed"
      class="option-search-changed"
      aria-pressed=${e.changedOnly?"true":"false"}
      title=${(0,n.kg)("editor.show_changed_only")}
      @click=${()=>e.setChangedOnly(!e.changedOnly)}
    >
      ${(0,n.kg)("editor.changed_only")}
    </button>
    <div role="status" aria-live="polite">
      ${a&&!i.length?o.qy`<p class="description">${(0,n.kg)(t?"editor.no_results":"editor.no_changed_options")}</p>`:o.s6}
    </div>
    ${i.length?o.qy`<ul class="option-search-results">
            ${i.map(t=>o.qy`<li>
                  <button
                    type="button"
                    class="option-search-result"
                    ?disabled=${!t.panel}
                    @click=${()=>{t.panel&&e.openOption(t.panel,t.key)}}
                  >
                    <span>${t.label}</span>
                    <span class="option-search-meta"
                      >${t.panelLabel||(0,n.kg)("editor.search_yaml_only")} · <code>${t.key}</code></span
                    >
                  </button>
                </li>`)}
          </ul>`:o.s6}
  </section>`}(this._optionSearchHost)} ${e?o.s6:this._renderActiveGroup()}
      </div>
      ${this.cardPicker.isOpen?(t=this.cardPicker,"type"===t.step?function(e){const t=e.search.toLowerCase(),a=U.filter(e=>!t||e.type.includes(t)||e.name.toLowerCase().includes(t)),i=(window.customCards||[]).filter(e=>{const a=(e.type||"").toLowerCase(),o=(e.name||"").toLowerCase();return"webrtc-camera"!==a&&"custom:webrtc-camera"!==a&&!o.includes("webrtc")&&(!t||a.includes(t)||o.includes(t))});return o.qy`
    <div class="card-picker-overlay" @click=${e.closeOnOverlayClick}>
      <div class="card-picker-dialog" @click=${e=>e.stopPropagation()}>
        <div class="card-picker-header">
          <span class="card-picker-header-title">Karte hinzufügen</span>
          <button class="card-picker-icon-btn" @click=${e.close} title="Schließen">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="card-picker-search-row">
          <input
            type="text"
            placeholder="Kartentyp suchen…"
            .value=${e.search}
            @input=${t=>e.setSearch(t.target.value)}
          />
        </div>
        <div class="card-type-grid">
          ${a.map(t=>o.qy`
              <button class="card-type-btn" @click=${()=>e.selectType(t.type)}>
                <ha-icon icon=${t.icon}></ha-icon>
                <span>${t.name}</span>
              </button>
            `)}
          ${i.map(t=>o.qy`
              <button class="card-type-btn" @click=${()=>e.selectType(t.type)}>
                <ha-icon icon="mdi:puzzle"></ha-icon>
                <span>${t.name||t.type}</span>
              </button>
            `)}
        </div>
      </div>
    </div>
  `}(t):function(e){const t=U.find(t=>t.type===e.selectedType)?.name||e.selectedType;return o.qy`
    <div class="card-picker-overlay" @click=${e.closeOnOverlayClick}>
      <div class="card-picker-dialog" @click=${e=>e.stopPropagation()}>
        <div class="card-picker-header">
          <button class="card-picker-icon-btn" @click=${e.backToTypes} title="Zurück">
            <ha-icon icon="mdi:arrow-left"></ha-icon>
          </button>
          <span class="card-picker-header-title">${t}</span>
          <button class="card-picker-icon-btn" @click=${e.close} title="Schließen">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="card-editor-content">
          <div class="card-editor-visual-host"></div>
          ${e.hasVisualEditor?o.s6:o.qy`
                  <div class="card-editor-yaml-label">YAML-Konfiguration:</div>
                  <textarea
                    class="card-editor-yaml-area"
                    .value=${e.yaml}
                    @input=${e.yamlChanged}
                    spellcheck="false"
                  ></textarea>
                `}
        </div>
        <div class="card-picker-footer">
          <button class="btn-secondary" @click=${e.close}>Abbrechen</button>
          <button class="btn-primary" @click=${e.confirm}>Speichern</button>
        </div>
      </div>
    </div>
  `}(t)):o.s6}
    `;var t}_renderActiveGroup(){const e=de.find(({key:e})=>e===this._activeGroup);return o.qy`
      ${t=de,a=this._activeGroup,s=e=>{this._activeGroup=e},o.qy`
    <div class="editor-tabs" role="tablist">
      ${t.map(({key:e,icon:i},r)=>o.qy`
          <button
            type="button"
            role="tab"
            class="editor-tab"
            id=${`editor-tab-${e}`}
            aria-selected=${e===a?"true":"false"}
            aria-controls="editor-tab-panel"
            tabindex=${e===a?0:-1}
            @click=${()=>s(e)}
            @keydown=${e=>((e,a)=>{const o="ArrowRight"===e.key?1:"ArrowLeft"===e.key?-1:0;if(0===o)return;e.preventDefault();const i=(a+o+t.length)%t.length;s(t[i].key);const r=e.currentTarget.parentElement?.children;r?.[i]?.focus()})(e,r)}
          >
            <ha-icon icon=${i}></ha-icon>
            <span>${(0,n.kg)(`editor.group_${e}`)}</span>
          </button>
        `)}
    </div>
  `}
      ${"start"===e.key?function(e){const t=bt(e.config);return null===t?o.s6:o.qy`
    <div class="presets">
      <div class="presets-title">${(0,n.kg)("editor.presets")}</div>
      <div class="presets-list">
        ${["simple","full"].map(a=>o.qy`
            <button
              type="button"
              class="preset"
              aria-pressed=${t===a?"true":"false"}
              @click=${()=>e.update(e=>{const o=function(e,t){return null===bt(e)?e:{...Object.fromEntries(Object.entries(e).filter(([e])=>"type"===e)),..."none"===t?{}:yt[t]}}(e,t===a?"none":a);for(const t of Object.keys(e))Reflect.deleteProperty(e,t);Object.assign(e,o)})}
            >
              <ha-icon icon=${ft[a]}></ha-icon>
              <span class="preset-name">${(0,n.kg)(`editor.preset_${a}`)}</span>
              <span class="preset-description">${(0,n.kg)(`editor.preset_${a}_desc`)}</span>
            </button>
          `)}
      </div>
    </div>
  `}(this._optionPanelHost):o.s6}
      <div class="panel-group" id="editor-tab-panel" role="tabpanel" aria-labelledby=${`editor-tab-${e.key}`}>
        ${(0,i.u)(e.panels,e=>e,e=>function(e,t,a){const i=e._expandedPanels.has(t.key);return o.qy`
    <div class="section panel${i?"":" collapsed"}" data-panel-key=${t.key}>
      <button
        type="button"
        class="panel-header"
        aria-expanded=${i?"true":"false"}
        @click=${()=>function(e,t){e._expandedPanels.has(t)?e._expandedPanels.delete(t):e._expandedPanels.add(t),Kt(e._expandedPanels),e.requestUpdate()}(e,t.key)}
      >
        <span class="panel-icon"><ha-icon icon=${t.icon}></ha-icon></span>
        <span class="panel-text">
          <span class="panel-title">${t.label}</span>
          ${t.description?o.qy`<span class="panel-description">${t.description}</span>`:o.s6}
        </span>
        <ha-icon class="panel-chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${i?o.qy`<div class="panel-body">${a()}</div>`:o.s6}
    </div>
  `}(this,_e(e),()=>this._renderPanelBody(e)))}
      </div>
    `;var t,a,s}_renderPanelBody(e){const t=this._optionPanelHost;switch(e){case"header":return function(e){const t=e.config,a=(0,ce.$7)(t),i=void 0!==customElements.get("search-card")&&void 0!==customElements.get("card-tools");return o.qy`
    <div class="section">
      ${Te(e,"show_house_status")} ${a?je(function(e){const{show_house_status_weather:t,show_weather:a}=e.config;return o.qy`
    ${Te(e,"show_house_status_weather",{defaultOn:!0})}
    ${!1!==t&&!1===a?st(e):o.s6}
  `}(e)):o.s6}
      ${it(e,"power_badge_entity","power-badge-entity",(0,n.kg)("editor.power_badge_none"),ot(e.hass,t=>t.startsWith("sensor.")&&"power"===e.hass?.states[t]?.attributes?.device_class&&!e.hass?.entities[t]?.entity_category))}
      ${it(e,"alarm_entity","alarm-entity",(0,n.kg)("editor.alarm_none"),ot(e.hass,e=>e.startsWith("alarm_control_panel.")))}
      ${it(e,"house_mode_entity","house-mode-entity",(0,n.kg)("editor.house_mode_none"),(s=e.hass,ot(s,e=>{if(!e.startsWith("input_select.")&&!e.startsWith("select."))return!1;const t=s?.entities[e]?.entity_category;return"config"!==t&&"diagnostic"!==t})))}
      <div class="description">${(0,n.kg)("editor.house_mode_desc")}</div>
      ${a?o.s6:o.qy`
              ${Te(e,"show_clock_card",{defaultOn:!0,description:!1})}
              ${Me("weather-start-date-card",(0,n.kg)("editor.weather_start_date_card"),t.weather_start_date_card??"date",[{value:"date",label:(0,n.kg)("editor.date_card_native")},{value:"button-card",label:"button-card"},{value:"markdown",label:(0,n.kg)("editor.date_card_markdown")}],t=>e.setOption("weather_start_date_card",t,"date"))}
            `}

      <div class="subsection-title">${(0,n.kg)("editor.header_badges")}</div>
      ${Te(e,"show_sun_badge",{description:!1})}
      ${Te(e,"show_unavailable_alert_badge",{description:!1})}
      <div class="description">${(0,n.kg)("editor.header_badges_desc")}</div>

      <div class="subsection-title">${(0,n.kg)("editor.search_block")}</div>
      ${Te(e,"show_search_card",{description:!1,disabled:!i})}
      <div class="description">
        ${i?(0,n.kg)("editor.show_search_card_desc"):(0,Fe._)((0,n.kg)("editor.show_search_card_missing"))}
      </div>
    </div>
  `;var s}(t);case"summaries":return function(e){const t=(0,ce.$7)(e.config),a=function(e){const t=(0,ce.$7)(e.config),a=new Map(kt.vF.map(e=>[e.key,e]));return(0,kt.z2)(e.config).filter(o=>{const i=a.get(o);return i?!(i.houseStatusOnly&&!t)&&("windows"===o?!1===e.config.show_security_summary:"locks"!==o||function(e){return Object.keys(e.hass?.states??{}).some(e=>e.startsWith("lock.")&&!(wt.O.initialized&&wt.O.isExcludedByLabel(e)))}(e)):t})}(e);return o.qy`
    <div class="section">
      <div class="description">${(0,n.kg)("editor.summaries_desc")}</div>
      <div class="section-order-list" id="status-tile-order" tabindex="-1">
        ${a.map((t,i)=>function(e,t,a,i){const s=kt.vF.find(e=>e.key===t),r=function(e){let t=$t.get(e);return t||(t=re({itemSelector:".status-tile",keyOf:e=>e.dataset.tileKey,clearScope:()=>e.editor.shadowRoot,onReorder:(t,a)=>xt(e,t,a)}),$t.set(e,t)),t}(e),c=s?(0,n.kg)(`editor.${s.flag}`):e.entityOptions().find(e=>e.entity_id===t)?.name??t,d="alarm"===t&&!e.config.alarm_entity,l=s=>o.qy`
    <button
      type="button"
      class="stack-move-button"
      ?disabled=${void 0===i[a+s]}
      aria-label=${`${c}: ${(0,n.kg)(-1===s?"editor.move_up":"editor.move_down")}`}
      @click=${()=>xt(e,t,i[a+s])}
    >
      <ha-icon icon=${-1===s?"mdi:arrow-up":"mdi:arrow-down"}></ha-icon>
    </button>
  `;return o.qy`
    <div
      class="section-order-item status-tile"
      data-tile-key=${t}
      draggable="true"
      @dragstart=${r.onDragStart}
      @dragend=${r.onDragEnd}
      @dragover=${r.onDragOver}
      @dragleave=${r.onDragLeave}
      @drop=${r.onDrop}
    >
      <span class="drag-handle"><ha-icon icon="mdi:drag"></ha-icon></span>
      ${s?o.qy`<ha-icon class="section-icon" icon=${s.icon}></ha-icon>`:o.qy`<ha-icon class="section-icon" icon="mdi:shape-outline"></ha-icon>`}
      ${s?e.checkbox(s.flag.replace(/_/g,"-"),c,!d&&De(e.config,s.flag,s.defaultOn),t=>e.toggle(s.flag,t,s.defaultOn),d):o.qy`
              <span class="section-label">${c}</span>
              <button
                type="button"
                class="btn-remove"
                aria-label=${`${c}: ${(0,n.kg)("editor.remove_entity")}`}
                @click=${()=>function(e,t){e.update(e=>{const a=(e.status_tile_entities??[]).filter(e=>e!==t);a.length>0?e.status_tile_entities=a:delete e.status_tile_entities,e.status_tile_order&&(e.status_tile_order=e.status_tile_order.filter(e=>e!==t))})}(e,t)}
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            `}
      <span class="status-tile-moves">${l(-1)}${l(1)}</span>
    </div>
  `}(e,t,i,a))}
      </div>
      ${t?o.qy`
              ${e.config.alarm_entity?o.s6:o.qy`<div class="description list-hint">${(0,n.kg)("editor.alarm_tile_hint")}</div>`}
              <div class="subsection-title">${(0,n.kg)("editor.status_tile_entities")}</div>
              ${Ze(e,{key:"status_tile_entities"})}
              <div class="description">${(0,n.kg)("editor.status_tile_entities_desc")}</div>
            `:o.qy`
              <div class="subsection-title">${(0,n.kg)("editor.arrangement")}</div>
              ${Me("summaries-columns",(0,n.kg)("editor.tiles_per_row"),String(e.config.summaries_columns||2),[{value:"2",label:"2"},{value:"4",label:"4"}],t=>e.update(e=>{"4"===t?e.summaries_columns=4:delete e.summaries_columns}))}
              ${Te(e,"compact_overview_summaries")}
            `}
    </div>
  `}(t);case"overviewSections":return function(e){const t=new Set(e.config.hidden_section_headings||[]);return o.qy`
    <div class="section">
      <div class="description">${(0,n.kg)("editor.overview_sections_desc")}</div>
      ${Pe.OH.filter(e=>e.toggle).map(t=>{if(ct[t.key])return function(e,t){const{badge:a,badgeOn:i,labelKey:s}=ct[t.key],{flag:r,defaultOn:c}=t.toggle,d=De(e.config,a,i),l=De(e.config,r,c),_=d?l?"both":"header":l?"section":"off",h="persons"===t.key&&(0,ce.$7)(e.config)?"editor.placement_status":"editor.placement_header",p=`placement-${t.key}`,u=(e,t,a,o)=>{a===o?Reflect.deleteProperty(e,t):Reflect.set(e,t,a)};return o.qy`
    <div class="form-row placement-row" data-options=${`${a} ${r}`}>
      <label for=${p}><ha-icon class="row-icon" icon=${t.icon}></ha-icon>${(0,n.kg)(s)}</label>
      <select
        id=${p}
        @change=${t=>{const o=t.target.value;e.update(e=>{u(e,a,"header"===o||"both"===o,i),u(e,r,"section"===o||"both"===o,c)})}}
      >
        ${[["off","editor.placement_off"],["header",h],["section","editor.placement_section"],..."both"===_?[["both","editor.placement_both"]]:[]].map(([e,t])=>o.qy`<option value=${e} ?selected=${e===_}>${(0,n.kg)(t)}</option>`)}
      </select>
    </div>
    ${"persons"===t.key&&d&&!(0,ce.$7)(e.config)?function(e){return je(Me("person-badge-layout",(0,n.kg)("editor.person_badge_layout"),e.config.person_badge_layout||"with_state",["minimal","with_state","with_state_and_time"].map(e=>({value:e,label:(0,n.kg)(`editor.person_badge_layout_${e}`)})),t=>e.setOption("person_badge_layout",t,"with_state")))}(e):o.s6}
  `}(e,t);const{flag:a,defaultOn:i}=t.toggle,s=De(e.config,a,i),r=a.replace(/_/g,"-");return o.qy`
          <div class="form-row toggle-row">
            <input
              type="checkbox"
              id=${r}
              ?checked=${s}
              @change=${t=>e.toggle(a,t.target.checked,i)}
            />
            <label for=${r}> <ha-icon class="row-icon" icon=${t.icon}></ha-icon>${(0,n.kg)(t.labelKey)} </label>
          </div>
          ${s?function(e,t){switch(t){case"weather":return je(o.qy`
        ${st(e)}
        ${Me("weather-start-weather-mode",(0,n.kg)("editor.weather_start_weather_mode"),(0,l.As)(e.config),[{value:"full",label:(0,n.kg)("editor.weather_mode_full")},{value:"compact_hourly",label:(0,n.kg)("editor.weather_mode_compact_hourly")}],t=>e.setOption("weather_start_weather_mode",t,(0,l.Rl)(e.config)))}
        ${(0,ce.$7)(e.config)&&"compact_hourly"===(0,l.As)(e.config)?Te(e,"show_sun_tiles",{defaultOn:!0,description:!1}):o.s6}
      `);case"agenda":return je(rt(e,"agenda_calendar_entities",e=>e.startsWith("calendar.")));case"todos":return je(o.qy`
        ${Te(e,"hide_completed_todos",{description:!1})}
        ${rt(e,"todos_entities",e=>e.startsWith("todo."))}
      `);case"waste":return je(rt(e,"waste_entities",e=>e.startsWith("sensor.")));case"alerts":return je(function(e){const t=new Set(e.config.alerts_hidden);return o.qy`
    ${nt.map(a=>o.qy`
        ${e.checkbox(`alert-${a.replace(/_/g,"-")}`,(0,n.kg)(`editor.alert_${a}`),!t.has(a),o=>{const i=nt.filter(e=>e===a?!o:t.has(e));e.update(e=>{i.length>0?e.alerts_hidden=i:delete e.alerts_hidden})})}
        <div class="description">${(0,n.kg)(`editor.alert_${a}_desc`)}</div>
      `)}
    ${t.has("appliances")?o.s6:rt(e,"appliance_entities",e=>e.startsWith("sensor.")||e.startsWith("binary_sensor.")||e.startsWith("input_select."))}
  `}(e));default:return o.s6}}(e,t.key):o.s6}
        `})}

      <details class="more-options">
        <summary>${(0,n.kg)("editor.hidden_section_headings")}</summary>
        <div class="description">${(0,n.kg)("editor.hidden_section_headings_desc")}</div>
        ${at.map(a=>e.checkbox(`hide-heading-${a.replace(/_/g,"-")}`,(0,n.kg)(`sections.${a}`),t.has(a),t=>e.update(e=>{const o=new Set(e.hidden_section_headings||[]);t?o.add(a):o.delete(a),o.size>0?e.hidden_section_headings=[...o]:delete e.hidden_section_headings})))}
      </details>
    </div>
  `}(t);case"favorites":return a=t,o.qy`
    <div class="section">
      ${Qe(a,{key:"favorite_entities",listId:"favorites-list",emptyLabel:(0,n.kg)("editor.no_favorites")})}
      <div class="description">${(0,n.kg)("editor.favorites_desc")}</div>
      ${Te(a,"favorites_show_state",{labelKey:"editor.show_state",description:!1})}
      ${Te(a,"favorites_hide_last_changed",{labelKey:"editor.hide_last_changed",description:!1})}

      <div class="subsection-title">${(0,n.kg)("editor.light_favorites")}</div>
      ${Qe(a,{key:"light_favorite_entities",listId:"light-favorite-entities",emptyLabel:(0,n.kg)("editor.no_light_favorites"),accept:e=>e.startsWith("light.")})}
      <div class="description">${(0,n.kg)("editor.light_favorites_desc")}</div>

      <div class="subsection-title">${(0,n.kg)("editor.quick_actions")}</div>
      ${Qe(a,{key:"quick_action_entities",listId:"quick-actions-list",emptyLabel:(0,n.kg)("editor.no_quick_actions")})}
      <div class="description">${(0,n.kg)("editor.quick_actions_desc")}</div>
    </div>
  `;case"sectionOrder":return function(e){const t=e._getWeatherStartLayoutItems(),a=e._getWeatherStartAreaOptions(),i=e._getWeatherStartFloorOptions(),s=e._config.custom_cards||[],r=e._config.custom_sections||[],c=t.some(e=>"summaries"===e.type),d=new Set(t.filter(e=>"area"===e.type&&e.area_id).map(e=>e.area_id));for(const e of t)if("floor"===e.type)for(const t of a)(e.floor_id?t.floor_id!==e.floor_id:t.floor_id)||d.add(t.area_id);const l=a.filter(e=>!d.has(e.area_id));let _=0;const h=t.some(e=>(_=e.stack_with_previous?_+1:0,_>=2)),p=t.map(t=>{const o=e._getWeatherStartItemMeta(t,a,s,r),i=e._getWeatherStartCustomCardIndex(t,s),n=e._getWeatherStartCustomSectionIndex(t,r);return{item:t,...o,disabled:e._isWeatherStartItemDisabled(t,s,r),expanded:e._expandedWeatherBlocks.has(t.id),customCard:i>=0?s[i]:void 0,customCardIndex:i,customSection:n>=0?r[n]:void 0,customSectionIndex:n,permanent:e._isHouseStatusItem(t),fixedGridCount:ye(t.parsed_config)}});return u={items:p,areas:a,floors:i,unplacedAreas:l,hasSummariesBlock:c,hasLongStackChain:h,renderCustomCardEditor:(t,a)=>function(e,t,a){const i=He(t._yaml_error,Boolean(t.yaml));return o.qy`
    <label class="form-row">
      <span class="form-label">${(0,n.kg)("editor.card_editor_title_label")}</span>
      <input
        type="text"
        style="flex: 1;"
        .value=${t.editor_title||""}
        placeholder=${(0,n.kg)("editor.card_editor_title_placeholder")}
        @change=${t=>e._updateCustomCardField(a,"editor_title",t.target.value)}
      />
    </label>
    <div class="description">${(0,n.kg)("editor.card_editor_title_help")}</div>
    <label class="form-row">
      <span class="form-label">${(0,n.kg)("editor.card_dashboard_title_label")}</span>
      <input
        type="text"
        style="flex: 1;"
        .value=${t.title||""}
        placeholder=${(0,n.kg)("editor.card_title_placeholder")}
        @change=${t=>e._updateCustomCardField(a,"title",t.target.value)}
      />
    </label>
    <div class="description">${(0,n.kg)("editor.weather_start_card_yaml_desc")}</div>
    <textarea
      rows="8"
      style="width:100%;box-sizing:border-box;font-family:monospace;font-size:12px;resize:vertical;"
      placeholder=${(0,n.kg)("editor.yaml_placeholder")}
      .value=${t.yaml||""}
      @change=${t=>e._updateCustomCardYaml(a,t.target.value)}
    ></textarea>
    <button class="btn-primary" style="margin-top: 6px;" @click=${()=>e._openCardEditorForCustomCard(a)}>
      ${(0,n.kg)("editor.edit_card_with_ha_editor")}
    </button>
    ${i}
  `}(e.content,t,a),renderCustomSectionEditor:(t,a)=>function(e,t,a){const i=t.cards||[];return o.qy`
    <div class="custom-item-row" style="margin-bottom: 8px;">
      <input
        type="text"
        .value=${t.title||""}
        placeholder=${(0,n.kg)("editor.custom_section_title_placeholder")}
        style="flex: 2;"
        @change=${t=>e._updateCustomSectionField(a,"title",t.target.value)}
      />
      <input
        type="text"
        .value=${t.icon||""}
        placeholder=${(0,n.kg)("editor.custom_section_icon_placeholder")}
        style="flex: 1;"
        @change=${t=>e._updateCustomSectionField(a,"icon",t.target.value)}
      />
    </div>
    <div class="description">${(0,n.kg)("editor.weather_start_section_cards_desc")}</div>
    ${0===i.length?o.qy`<div class="empty-state">${(0,n.kg)("editor.no_custom_cards")}</div>`:i.map((t,i)=>{const s=He(t._yaml_error,Boolean(t.yaml));return o.qy`
              <div class="custom-item" style="margin-bottom: 8px;">
                <div class="custom-item-header">
                  <strong>${me(t,`${(0,n.kg)("editor.new_card")} ${i+1}`)}</strong>
                  <button class="btn-remove" @click=${()=>e._removeCardFromSection(a,i)}>
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="custom-item-fields">
                  <label>${(0,n.kg)("editor.card_editor_title_label")}</label>
                  <input
                    type="text"
                    .value=${t.editor_title||""}
                    placeholder=${(0,n.kg)("editor.card_editor_title_placeholder")}
                    @change=${t=>e._updateSectionCardField(a,i,"editor_title",t.target.value)}
                  />
                  <div class="description">${(0,n.kg)("editor.card_editor_title_help")}</div>
                  <label>${(0,n.kg)("editor.card_dashboard_title_label")}</label>
                  <input
                    type="text"
                    .value=${t.title||""}
                    placeholder=${(0,n.kg)("editor.card_title_placeholder")}
                    @change=${t=>e._updateSectionCardField(a,i,"title",t.target.value)}
                  />
                  <textarea
                    rows="5"
                    placeholder=${(0,n.kg)("editor.yaml_placeholder")}
                    .value=${t.yaml||""}
                    style="width: 100%;"
                    @change=${t=>e._updateSectionCardYaml(a,i,t.target.value)}
                  ></textarea>
                  <button
                    class="btn-primary"
                    style="margin-top: 6px;"
                    @click=${()=>e._openCardEditorForSectionCard(a,i)}
                  >
                    ${(0,n.kg)("editor.edit_card_with_ha_editor")}
                  </button>
                  <div class="custom-item-validation">${s}</div>
                </div>
              </div>
            `})}
    <button
      class="btn-primary"
      style="margin-top: 4px;"
      @click=${()=>e._openCardPickerForSection(a)}
    >
      ${(0,n.kg)("editor.add_card_to_section")}
    </button>
  `}(e.content,t,a),...e.dragSort,onToggleExpanded:t=>e._toggleWeatherBlockExpanded(t),onRemove:t=>e._removeWeatherStartItem(t),onSummarySizeChanged:(t,a)=>e._weatherStartSummarySizeChanged(t,a),onStackChanged:(t,a)=>e._toggleWeatherStartItemStack(t,a),onTitleChanged:(t,a)=>e._weatherStartTitleChanged(t,a),onYamlChanged:(t,a)=>e._updateWeatherStartItemYaml(t,a),onResetYaml:t=>e._resetWeatherStartItemYaml(t),onAddCard:e._openCardPickerForWeatherStartCard,onAddSummaries:()=>e._addWeatherStartSummaries(),onAddSection:()=>e._addWeatherStartSection(),onAddArea:t=>e._addWeatherStartArea(t),onAddFloor:t=>e._addWeatherStartFloor(t)},o.qy`
    <div class="section">
      <div class="description">${(0,n.kg)("editor.weather_start_order_desc")}</div>
      ${u.hasLongStackChain?o.qy`
              <div style="color:var(--warning-color,#f0a000);font-size:12px;margin:0 0 10px 0;">
                ${(0,n.kg)("editor.weather_start_stack_warning")}
              </div>
            `:o.s6}
      <div class="section-order-list" id="weather-start-order-list">
        ${u.items.map(({item:e,icon:t,label:a,disabled:i,expanded:s,customCard:r,customCardIndex:c,customSection:d,customSectionIndex:l,fixedGridCount:_,permanent:h})=>{const p=!!e.yaml,m=!h&&"area"!==e.type&&"floor"!==e.type;return o.qy`
              <div>
                <div
                  class="section-order-item ${i?"disabled":""}"
                  data-ws-id=${e.id}
                  draggable="true"
                  @dragstart=${u.onDragStart}
                  @dragend=${u.onDragEnd}
                  @dragover=${u.onDragOver}
                  @dragleave=${u.onDragLeave}
                  @drop=${u.onDrop}
                >
                  <span class="drag-handle" draggable="true"><ha-icon icon="mdi:drag"></ha-icon></span>
                  <ha-icon class="section-icon" icon=${t}></ha-icon>
                  <span class="section-label">${a}</span>
                  ${i?o.qy`<span class="section-hidden-tag">(${(0,n.kg)("editor.section_hidden")})</span>`:o.s6}
                  ${p?o.qy`<ha-icon class="override-icon" icon="mdi:code-braces"></ha-icon>`:o.s6}
                  <button
                    class="icon-btn"
                    style="margin-left:auto;"
                    title=${(0,n.kg)("editor.weather_start_block_expand")}
                    @click=${t=>{t.stopPropagation(),u.onToggleExpanded(e.id)}}
                  >
                    <ha-icon icon=${s?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                  </button>
                  ${m?o.qy`<button
                          class="icon-btn"
                          title=${(0,n.kg)("editor.remove")}
                          @click=${t=>{t.stopPropagation(),u.onRemove(e.id)}}
                        >
                          <ha-icon icon="mdi:delete-outline"></ha-icon>
                        </button>`:o.s6}
                </div>
                ${s?o.qy`
                        <div class="section-order-details">
                          ${r?u.renderCustomCardEditor(r,c):o.s6}
                          ${d?u.renderCustomSectionEditor(d,l):o.s6}
                          ${r||d||"summaries"!==e.type?o.s6:o.qy`
                                  <label class="form-row">
                                    <span class="form-label">${(0,n.kg)("editor.weather_start_summary_size")}</span>
                                    <select
                                      style="flex:1;"
                                      .value=${e.summary_size||"mini"}
                                      @change=${t=>u.onSummarySizeChanged(e.id,t.target.value)}
                                    >
                                      <option value="mini">
                                        ${(0,n.kg)("editor.weather_start_summary_size_mini")}
                                      </option>
                                      <option value="normal">
                                        ${(0,n.kg)("editor.weather_start_summary_size_normal")}
                                      </option>
                                    </select>
                                  </label>
                                `}
                          ${r||d||!(0,Ot.w)(e.type)?o.s6:o.qy`
                                  <label class="form-row">
                                    <span class="form-label">${(0,n.kg)("editor.weather_start_block_title")}</span>
                                    <input
                                      type="text"
                                      style="flex:1;"
                                      .value=${e.title||""}
                                      placeholder=${(0,n.kg)("editor.weather_start_block_title_placeholder")}
                                      @change=${t=>u.onTitleChanged(e.id,t.target.value)}
                                    />
                                  </label>
                                `}
                          ${r||d?o.s6:o.qy`
                                  <label class="form-row toggle-row">
                                    <input
                                      type="checkbox"
                                      ?checked=${!0===e.stack_with_previous}
                                      @change=${t=>u.onStackChanged(e.id,t.target.checked)}
                                    />
                                    <span>${(0,n.kg)("editor.weather_start_stack_with_previous")}</span>
                                  </label>
                                  <div class="description">${(0,n.kg)("editor.weather_start_block_yaml_desc")}</div>
                                  <textarea
                                    rows="6"
                                    style="width:100%;box-sizing:border-box;font-family:monospace;font-size:12px;resize:vertical;"
                                    placeholder=${(0,n.kg)("editor.yaml_placeholder")}
                                    .value=${e.yaml||""}
                                    @change=${t=>u.onYamlChanged(e.id,t.target.value)}
                                  ></textarea>
                                  ${e._yaml_error?o.qy`<div style="color:var(--error-color);font-size:12px;margin-top:4px;">
                                          ${e._yaml_error}
                                        </div>`:o.s6}
                                  ${_>0?o.qy`<div
                                          style="color:var(--warning-color,#f0a000);font-size:12px;margin-top:4px;"
                                        >
                                          ${(0,n.kg)("editor.weather_start_responsive_warning").replace("{count}",String(_))}
                                        </div>`:o.s6}
                                  ${e.parsed_config?o.qy`<div
                                          style="color:var(--success-color,green);font-size:12px;margin-top:4px;"
                                        >
                                          ${(0,n.kg)("editor.yaml_valid")}
                                        </div>`:o.s6}
                                  ${p?o.qy`<button
                                          class="text-btn"
                                          style="margin-top:8px;"
                                          @click=${()=>u.onResetYaml(e.id)}
                                        >
                                          ${(0,n.kg)("editor.weather_start_block_reset")}
                                        </button>`:o.s6}
                                `}
                        </div>
                      `:o.s6}
              </div>
            `})}
      </div>
      <div class="description" style="margin: 12px 0 6px 0;">${(0,n.kg)("editor.weather_start_add_content_desc")}</div>
      <div class="custom-item-row weather-start-add-row">
        <button class="btn-primary" @click=${u.onAddCard}>${(0,n.kg)("editor.weather_start_add_card")}</button>
        ${u.hasSummariesBlock?o.s6:o.qy`<button class="btn-primary" @click=${u.onAddSummaries}>
                ${(0,n.kg)("editor.weather_start_add_summaries")}
              </button>`}
        <button class="btn-primary" @click=${u.onAddSection}>
          ${(0,n.kg)("editor.weather_start_add_section")}
        </button>
        <select @change=${u.onAddArea}>
          <option value="">${(0,n.kg)("editor.weather_start_add_area")}</option>
          ${u.unplacedAreas.map(e=>o.qy`<option value=${e.area_id}>${e.name}</option>`)}
        </select>
        <select @change=${u.onAddFloor}>
          <option value="">${(0,n.kg)("editor.weather_start_add_floor")}</option>
          ${u.floors.map(e=>o.qy`<option value=${e.floor_id||"__none__"}>${e.name}</option>`)}
        </select>
      </div>
    </div>
  `;var u}(this.weatherStart);case"areas":return o.qy`${mt(this.rooms,this._getSortedAreas(),this._getNormalizedAreasDisplay())}
        ${Te(t,"use_default_area_sort")}`;case"areaCards":return function(e,t){return o.qy`
    <div class="section">
      ${Te(e,"group_by_floors",{description:!1})}
      ${Me("area-display-type",(0,n.kg)("editor.area_display_type"),e.config.area_display_type??"compact",[{value:"compact",label:(0,n.kg)("editor.area_display_type_compact")},{value:"picture",label:(0,n.kg)("editor.area_display_type_picture")}],e=>t(e))}
      ${Me("overview-area-card-columns",(0,n.kg)("editor.overview_area_card_columns"),String(e.config.overview_area_card_columns??"full"),[{value:"full",label:"1"},{value:"6",label:"2"},{value:"4",label:"3"}],t=>e.setOption("overview_area_card_columns","full"===t?"full":Number(t),"full"))}
      ${Te(e,"show_switches_on_areas")} ${Te(e,"show_alerts_on_areas")}
      ${Te(e,"highlight_lit_areas",{description:!1})}
    </div>
  `}(t,e=>this.rooms._globalAreaDisplayTypeChanged(e));case"areaOptions":return function(e){const t=(t,a=!1)=>Te(e,t,{defaultOn:a,description:!1});return o.qy`
    <div class="section">
      <div class="description">${(0,n.kg)("editor.room_blocks_desc")}</div>
      ${t("show_cameras_in_rooms",!0)} ${t("show_energy_in_rooms",!0)} ${t("show_ups_in_rooms",!0)}
      ${t("show_locks_in_rooms")} ${Te(e,"show_switches_section_in_rooms")}
      ${Te(e,"show_helpers_section_in_rooms")} ${Te(e,"show_sensors_section_in_rooms")}
      ${t("show_vacuums_section_in_rooms")} ${t("show_automations_in_rooms")} ${t("show_scripts_in_rooms")}

      <div class="subsection-title">${(0,n.kg)("editor.room_contacts")}</div>
      ${t("show_window_contacts_in_rooms")} ${t("show_door_contacts_in_rooms")}
      ${t("show_garage_door_contacts_in_rooms")}

      <div class="subsection-title">${(0,n.kg)("editor.tile_controls")}</div>
      ${Te(e,"show_climate_activity",{defaultOn:!0})}
      ${Te(e,"hide_grouped_climate_members",{defaultOn:!0})}
      ${Te(e,"show_cover_controls_in_rooms")} ${Te(e,"extended_tile_controls")}

      <div class="subsection-title">${(0,n.kg)("editor.camera_images")}</div>
      ${Te(e,"camera_live_toggle")}
      ${!0===e.config.camera_live_toggle?je(Te(e,"camera_pause_when_hidden")):o.s6}
    </div>
  `}(t);case"roomPins":return function(e){return o.qy`
    <div class="section">
      ${Qe(e,{key:"room_pin_entities",listId:"room-pins-list",emptyLabel:(0,n.kg)("editor.no_room_pins"),withArea:!0})}
      <div class="description">${(0,Fe._)((0,n.kg)("editor.room_pins_desc"))}</div>
      ${Te(e,"room_pins_show_state",{labelKey:"editor.show_state",description:!1})}
      ${Te(e,"room_pins_hide_last_changed",{labelKey:"editor.hide_last_changed",description:!1})}
    </div>
  `}(t);case"navigation":return function(e){return o.qy`<div class="section">
    ${Te(e,"show_summary_views")} ${Te(e,"show_room_views")}
    ${Te(e,"show_energy_view")}
  </div>`}(t);case"lightsPage":return function(e){const{config:t}=e;return o.qy`<div class="section">
    ${_t(e,!1!==t.show_light_summary,"show_light_view")}
    ${Te(e,"group_lights_by_floors",{description:!1})}
    ${Te(e,"group_lights_by_areas",{description:!1})} ${Te(e,"nested_light_groups")}
    ${e.checkbox("lights-sort-by-name",(0,n.kg)("editor.lights_sort_by_name"),"name"===t.lights_sort_by,t=>lt(e,"lights_sort_by",t?"name":void 0))}
    <div class="description">${(0,n.kg)("editor.lights_sort_by_name_desc")}</div>
  </div>`}(t);case"coversPage":return function(e){return o.qy`<div class="section">
    ${_t(e,!1!==e.config.show_covers_summary,"show_covers_view")}
    ${Te(e,"group_covers_by_floors",{description:!1})}
    ${Te(e,"group_covers_by_areas",{description:!1})} ${Te(e,"show_partially_open_covers")}
  </div>`}(t);case"securityPage":return function(e){const{config:t}=e,a=!0===t.cctv_show_activity;return o.qy`<div class="section">
    ${_t(e,!1!==t.show_security_summary,"show_security_view")}
    ${Te(e,"group_security_by_areas",{description:!1})}
    ${Te(e,"hide_hidden_areas_in_security")} ${Te(e,"show_cameras_in_security")}
    ${Te(e,"show_security_activity",{description:!1})}
    ${!0===t.show_security_activity?je(Me("security-activity-position",(0,n.kg)("editor.security_activity_position"),"end"===t.security_activity_position?"end":"start",[{value:"start",label:(0,n.kg)("editor.position_start")},{value:"end",label:(0,n.kg)("editor.position_end")}],t=>lt(e,"security_activity_position","end"===t?"end":void 0))):o.s6}
    <div class="subsection-title">${(0,n.kg)("editor.security_extra_entities")}</div>
    ${Qe(e,{key:"security_extra_entities",listId:"security-extra-entities",emptyLabel:(0,n.kg)("editor.no_security_extra_entities")})}

    <div class="subsection-title">${(0,n.kg)("editor.camera_page")}</div>
    ${Te(e,"show_cctv_view")}
    ${!0===t.show_cctv_view?je(o.qy`
            ${e.checkbox("cctv-show-activity",(0,n.kg)("editor.cctv_show_activity"),a,a=>{void 0===t.show_camera_events?e.update(e=>Object.assign(e,{cctv_show_activity:a,show_camera_events:!1})):e.toggle("cctv_show_activity",a,!1)})}
            <div class="description">${(0,n.kg)("editor.cctv_show_activity_desc")}</div>
            ${e.checkbox("show-camera-events",(0,n.kg)("editor.show_camera_events"),t.show_camera_events??a,t=>e.update(e=>Object.assign(e,{show_camera_events:t})))}
            <div class="description">${(0,n.kg)("editor.show_camera_events_desc")}</div>
          `):o.s6}
  </div>`}(t);case"climatePage":return function(e){const{config:t}=e;return o.qy`<div class="section">
    ${_t(e,!0===t.show_climate_summary,"show_climate_view")}
    ${Te(e,"show_climate_air_quality")}
    ${!0===t.show_climate_air_quality?je(o.qy`
            ${dt(e,"climate_humidity_threshold",{label:(0,n.kg)("editor.climate_humidity_threshold"),defaultValue:65,min:1,max:100,unit:"%"})}
            ${dt(e,"climate_co2_threshold",{label:(0,n.kg)("editor.climate_co2_threshold"),defaultValue:1200,min:400,max:5e3,unit:"ppm"})}
          `):o.s6}
  </div>`}(t);case"batteryPage":return function(e){const{config:t}=e,a=(a,o)=>dt(e,a,{label:(0,n.kg)(o),defaultValue:p(a,t),min:1,max:99,unit:"%"});return o.qy`<div class="section">
    ${_t(e,!1!==t.show_battery_summary,"show_battery_view")}
    ${a("battery_critical_threshold","editor.battery_critical_below")}
    ${a("battery_low_threshold","editor.battery_low_below")}
    ${Me("unavailable-batteries-bucket",(0,n.kg)("editor.unavailable_batteries_bucket"),"critical"===t.unavailable_batteries_bucket?"critical":"good",[{value:"good",label:(0,n.kg)("batteries.good")},{value:"critical",label:(0,n.kg)("batteries.critical")}],t=>lt(e,"unavailable_batteries_bucket","critical"===t?"critical":void 0))}
    ${Te(e,"group_batteries_by_areas",{description:!1})}
    ${Te(e,"show_area_in_battery_view",{description:!1})}
    ${Te(e,"hide_mobile_app_batteries",{description:!1})}
    ${Te(e,"hide_battery_notes_entities",{description:!1})}

    <div class="subsection-title">${(0,n.kg)("editor.maintenance_page")}</div>
    ${Te(e,"show_maintenance_view",{defaultOn:!0})}
    ${!1===t.show_maintenance_view?o.s6:je(Te(e,"show_maintenance_activity",{defaultOn:!0}))}
  </div>`}(t);case"design":return function(e){const t=h("overview_max_columns");return o.qy`
    <div class="section">
      ${function(e){const t=e._config.theme||"",a=e._config.background||{},s=a.image,r="number"==typeof a.opacity?a.opacity:100,c=Object.keys(e._hass?.themes.themes||{}),d=Xe(c,t,e._showAllThemes),l=Xe(c,t,!1).length<c.length;return o.qy`
    <div class="form-row">
      <label class="form-label">${(0,n.kg)("editor.theme")}</label>
      <select
        style="flex: 1;"
        @change=${t=>function(e,t){const a={...e._config};t?a.theme=t:delete a.theme,e._fireConfigChanged(a)}(e,t.target.value.trim())}
      >
        <option value="" ?selected=${!t}>${(0,n.kg)("editor.theme_default")}</option>
        ${(0,i.u)(d,e=>e,e=>o.qy`<option value=${e} ?selected=${e===t}>${e}</option>`)}
      </select>
    </div>
    ${l?o.qy`<button
            type="button"
            class="btn-secondary"
            style="margin-top: 8px;"
            aria-expanded=${e._showAllThemes?"true":"false"}
            @click=${()=>{e._showAllThemes=!e._showAllThemes}}
          >
            ${e._showAllThemes?(0,n.kg)("editor.theme_show_less"):`${(0,n.kg)("editor.theme_show_all")} (${c.length})`}
          </button>`:o.s6}
    <div class="description">${(0,n.kg)("editor.theme_desc")}</div>
    <div class="form-row" style="display: block;">
      ${customElements.get("ha-form")?o.qy`<ha-form
              .hass=${e._hass}
              .data=${{image:s}}
              .schema=${Je}
              .computeLabel=${()=>(0,n.kg)("editor.background_image")}
              @value-changed=${t=>et(e,t.detail.value.image)}
            ></ha-form>`:o.qy`<label>${(0,n.kg)("editor.background_image")}</label>
              <input
                type="text"
                .value=${"string"==typeof s?s:""}
                placeholder="/local/background.jpg"
                @change=${t=>et(e,t.target.value.trim())}
              />`}
      <div class="description">${(0,n.kg)("editor.background_image_desc")}</div>
    </div>
    ${s?o.qy`<div class="form-row">
              <label class="form-label">${(0,n.kg)("editor.background_opacity")}</label>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                style="flex: 1;"
                .value=${String(r)}
                @change=${t=>tt(e,"opacity",Number(t.target.value))}
              />
              <span>${r}%</span>
            </div>
            ${e._renderCheckbox("dashboard-background-fixed",(0,n.kg)("editor.background_fixed"),"fixed"===a.attachment,t=>tt(e,"attachment",t?"fixed":void 0))}`:o.s6}
  `}(e.editor)}
      <div class="subsection-title">${(0,n.kg)("editor.arrangement")}</div>
      ${Me("overview-max-columns",(0,n.kg)("editor.overview_max_columns"),String(e.config.overview_max_columns??3),(t?.values??[1,2,3,4]).map(e=>({value:String(e),label:String(e)})),t=>e.setOption("overview_max_columns",Number(t),3))}
      ${Te(e,"dense_section_placement")} ${Te(e,"hide_unavailable_entities")}
    </div>
  `}(t);case"visibility":return At(this);case"customContent":return Re(this.customContent);case"diagnostics":return this._renderDiagnostics()}var a}_renderDiagnostics(){return function(e,t,a){const i=e??[];return o.qy`
    <div class="description">${(0,n.kg)("editor.diagnostics_help")}</div>
    <button type="button" class="btn-primary" @click=${t}>${(0,n.kg)("editor.diagnostics_check")}</button>
    <div role="status" aria-live="polite">
      ${e&&!e.length?o.qy`<p class="yaml-status valid">
              <ha-icon icon="mdi:check-circle"></ha-icon>${(0,n.kg)("editor.diagnostics_ok")}
            </p>`:o.s6}
    </div>
    ${["error","warning","info"].map(e=>o.qy`${i.some(t=>t.severity===e)?o.qy`<h3 class="subsection-title">${(0,n.kg)("editor.diagnostics_severity_"+e)}</h3>`:o.s6}
        ${i.filter(t=>t.severity===e).map(e=>o.qy`<div class="custom-item" style="overflow-wrap:anywhere">
                <strong>${(0,n.kg)("editor.diagnostics_"+(e.status??e.code))}</strong>${e.entityId?o.qy`: ${e.entityId}`:o.s6}
                <div>${e.path}</div>
                <button type="button" class="text-btn" @click=${()=>a(e.path)}>
                  ${(0,n.kg)("editor.diagnostics_open")}
                </button>
              </div>`)}`)}
  `}(this._diagnosticsChecked&&this._hass?this._diagnostics.inspect(this._config,this._hass):null,()=>f(()=>{this._diagnosticsChecked=!0,this.requestUpdate()}),e=>{this._openDiagnosticLocation(e)})}_showPanel(e){var t;this._optionSearch="",this._showChangedOnly=!1,this._activeGroup=(t=e,de.find(e=>e.panels.includes(t)).key),function(e,t){e._expandedPanels.has(t)||(e._expandedPanels.add(t),Kt(e._expandedPanels),e.requestUpdate())}(this,e)}async _jumpToOption(e,t){this._showPanel(e),await this.updateComplete;const a=this.shadowRoot?.getElementById(t.replace(/_/g,"-"))??this.shadowRoot?.querySelector(`[data-options~="${t}"] select`),o=a??this.shadowRoot?.querySelector(`[data-panel-key="${e}"] .panel-header`);o?.scrollIntoView({block:a?"center":"start",behavior:"smooth"}),o?.focus({preventScroll:!0}),a?.closest(".form-row")?.animate?.([{background:"color-mix(in srgb, var(--primary-color) 24%, transparent)"},{}],1600)}async _openDiagnosticLocation(e){const t=function(e){const t=e.split(/[.[]/)[0],a=ze[t],o=Ve.find(e=>e.key===t)?.panel;return a||o?a||o:t.startsWith("weather_start")?"sectionOrder":t.endsWith("_entities")?"overviewSections":"design"}(e);this._showPanel(t);const a=e.startsWith("areas_options.")?e.split(".")[1]:void 0;a&&this.rooms.expandArea(a),this.requestUpdate(),await this.updateComplete;const o=this.shadowRoot?.querySelector(`[data-panel-key="${t}"] .panel-header`),i=a?[...this.shadowRoot?.querySelectorAll(".area-item")??[]].find(e=>e.dataset.areaId===a):void 0;(i??o)?.scrollIntoView({block:"start",behavior:"smooth"}),a&&e.includes("view_override")&&i?.querySelector("textarea")?.focus()}_renderCheckbox(e,t,a,i,s=!1){return o.qy`
      <div class="form-row toggle-row">
        <input
          type="checkbox"
          id=${e}
          ?checked=${a}
          ?disabled=${s}
          @change=${e=>i(e.target.checked)}
        />
        <label for=${e} class=${s?"disabled-label":""}>${t}</label>
      </div>
    `}_toggleChanged(e,t,a){if(!this._hass)return;const o={...this._config,[e]:t};t===p(e,this._config,a)&&Reflect.deleteProperty(o,e),this._applyConfig(o)}_simpleOptionChanged(e,t,a){const o={...this._config};t===p(e,this._config,a)?delete o[e]:o[e]=t,this._applyConfig(o)}_applyConfig(e){this._config=e,this._fireConfigChanged(e)}_applyYamlConfig(e,t){if(t)return this._config=e,void this.requestUpdate();this._applyConfig(e)}_fireConfigChanged(e){this._isUpdatingConfig=!0,this._config=e,function(e,t){e.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}(this,function(e,t){const a=function(e){const t={...e};return delete t.overview_layout,delete t.sections_order,delete t.show_video_tips,delete t.search_card_variant,t}(e);delete a.inline_editor,a.custom_views&&(a.custom_views=a.custom_views.map(we)),a.custom_cards&&(a.custom_cards=a.custom_cards.map(we)),a.custom_badges&&(a.custom_badges=a.custom_badges.map(we)),a.custom_sections&&(a.custom_sections=a.custom_sections.map(e=>({...we(e),cards:(e.cards||[]).map(we)}))),a.weather_start_layout_items&&(a.weather_start_layout_items=a.weather_start_layout_items.map(we));const o=t?(0,c.KA)(Object.values(t.areas),a.areas_display):a.areas_display;if(o?a.areas_display=o:delete a.areas_display,a.areas_options){const e=t?new Set(Object.keys(t.areas||{})):null,o={};for(const[t,i]of Object.entries(function(e){if(!e)return;const t={};for(const[a,o]of Object.entries(e)){const e={...o};delete e.webrtc_cameras,Object.keys(e).length>0&&(t[a]=e)}return Object.keys(t).length>0?t:void 0}(a.areas_options)||{})){if(e&&!e.has(t))continue;const a={...i};i.custom_cards&&(a.custom_cards=i.custom_cards.map(we)),i.view_override&&(a.view_override=we(i.view_override)),o[t]=a}Object.keys(o).length>0?a.areas_options=o:delete a.areas_options}return a}(e,this._hass)),setTimeout(()=>{this._isUpdatingConfig=!1},0)}updated(e){super.updated(e),this._openingMeasured||((0,r.PZ)("editor-open"),this._openingMeasured=!0),this.cardPicker.mountVisualEditor()}_createOptionSearchHost(){const e=this;return{get config(){return e._config},get query(){return e._optionSearch},get changedOnly(){return e._showChangedOnly},setQuery:t=>{e._optionSearch=t},setChangedOnly:t=>{e._showChangedOnly=t},openOption:(t,a)=>{e._jumpToOption(t,a)}}}createOptionPanelHost(){const e=this;return{get hass(){return e._hass},get config(){return e._config},editor:e,entityListState:this._entityListState,checkbox:this._renderCheckbox.bind(this),toggle:this._toggleChanged.bind(this),setOption:this._simpleOptionChanged.bind(this),update:t=>{const a={...e._config};t(a),e._applyConfig(a)},requestUpdate:this.requestUpdate.bind(this),entityOptions:()=>e._entityOptions.all(e._hass,e._config),filterEntities:(t,a)=>e._entityOptions.filter(e._hass,e._config,t,a),sortedAreas:this._getSortedAreas.bind(this)}}}Lt.properties={_config:{state:!0},_optionSearch:{state:!0},_showChangedOnly:{state:!0},_showAllThemes:{state:!0},_activeGroup:{state:!0}},Lt.styles=qe,customElements.define("dashboard-strategy-editor",Lt)},7773(e,t,a){a.r(t),a.d(t,{editorTranslationsReady:()=>s});const o=JSON.parse('{"editor":{"diagnostics_check":"Check configuration","diagnostics_help":"Checks structured entity references. Templates and stream names are not checked. Settings are preserved.","diagnostics_ok":"No missing or unavailable entity references found.","diagnostics_missing":"Entity missing","diagnostics_unavailable":"Currently unavailable","diagnostics_open":"Open editor section","entity_existing_restricted":"Existing diagnostic/configuration entry","override_active":"Custom room layout","override_active_help":"Replaces the automatic room view. Click to edit its YAML.","section_hidden":"hidden","stack_order":"Room block order","stack_order_desc":"Drag blocks to set their order in this room view.","stack_order_inactive":"Not present in this room","energy_link_dashboard":"Link to energy dashboard","target_section":"Show in","theme":"Theme","overview_max_columns":"Columns on the start page","overview_area_card_columns":"Cards per row","weather_start_weather_mode":"Display","weather_mode_full":"Full","weather_mode_compact_hourly":"Compact (next hours)","weather_start_date_card":"Date card","date_card_native":"Native date card (HA 2026.12+)","date_card_markdown":"Native Markdown card","theme_default":"Home Assistant default","theme_show_all":"Show all installed themes","theme_show_less":"Show fewer themes","theme_desc":"Custom pages with their own theme keep it.","background_image":"Background image","background_image_desc":"Upload an image, pick one from the media or enter a path such as /local/background.jpg.","background_opacity":"Opacity","background_fixed":"Fix background while scrolling","weather_entity":"Weather entity","weather_entity_auto":"Auto-detect","weather_entity_desc":"Manually select a weather entity. If nothing is selected, the first available weather entity is used automatically.","show_house_status":"House status","show_house_status_desc":"Clock, weather, persons, power, alarm, locks and summaries in one block. The separate blocks are then left out.","show_house_status_weather":"Weather in the card","show_house_status_weather_desc":"Stays even when you turn off the “Weather” section.","show_sun_tiles":"Sunrise and sunset tiles","highlight_lit_areas":"Glow golden while lights are on","highlight_lit_areas_desc":"Area cards glow golden while a light in the room is on.","show_clock_card":"Clock","show_clock_card_desc":"Shows the clock card on the overview.","show_person_badges":"Persons","person_badge_layout":"Display","person_badge_layout_desc":"Controls whether person badges only show the name, include the current state, or include state and relative time.","person_badge_layout_minimal":"Name only","person_badge_layout_with_state":"Name and state","person_badge_layout_with_state_and_time":"Name, state, and time","alarm_entity":"Alarm system","alarm_none":"None","alarm_desc":"Select an alarm control panel entity. When the clock card is active, the alarm panel is shown next to it. Without the clock card, the alarm panel takes the full width.","house_mode_entity":"House mode","house_mode_none":"None","house_mode_desc":"A select helper (input_select or select), for example with “Home” and “Vacation”.","show_search_card":"Search field","show_search_card_desc":"Shows the custom:search-card directly below the clock on the overview.","show_search_card_missing":"Requires <strong>search-card</strong> and <strong>card-tools</strong> to be installed.","show_unavailable_alert_badge":"Unavailable devices","show_unavailable_alert_badge_desc":"Adds a header badge with the number of devices currently unavailable.","show_now_playing_badge":"Now playing","show_now_playing_badge_desc":"Shows the title playing on the first active media player in the header.","show_sun_badge":"Sunrise and sunset","show_sun_badge_desc":"Shows the time of the next sunset in the header, and of the next sunrise at night.","show_updates_badge":"Available updates","show_updates_badge_desc":"Adds a header badge with the count of visible update entities that have pending updates.","compact_overview_summaries":"Compact tiles","compact_overview_summaries_desc":"Only without a custom block order.","columns_desc":"Choose how summary cards should be displayed. The layout adjusts automatically when cards are hidden.","group_security_by_areas":"Group by rooms","group_security_by_areas_desc":"Uses an area-oriented layout similar to Home Assistant\'s security panel.","show_security_activity":"Activity of the last 24 hours","show_security_activity_desc":"Adds a native logbook card when the logbook integration is available.","security_activity_position":"Position","position_start":"Start","position_end":"End","security_extra_entities":"More entities on this page","show_light_summary":"Lights","show_light_view":"Keep the page without its tile","show_light_view_desc":"The tile is switched off under “Summaries”.","group_lights_by_floors":"Group by floors","group_lights_by_floors_desc":"Groups lights in the lights view by floors. Each floor gets its own section with on/off buttons.","group_lights_by_areas":"Group by rooms","group_lights_by_areas_desc":"Groups lights by area, nested below floors when both options are enabled.","group_covers_by_floors":"Group by floors","group_covers_by_floors_desc":"Groups covers in the covers view by floors. Each floor gets its own subsection with a heading. Awnings and windows remain unsplit.","group_covers_by_areas":"Group by rooms","group_covers_by_areas_desc":"Groups covers by area, nested below floors when both options are enabled.","nested_light_groups":"Make light groups expandable","nested_light_groups_desc":"The single lights then appear below their group.","lights_sort_by_name":"Sort alphabetically","lights_sort_by_name_desc":"Otherwise the light changed last is on top. Also applies to rooms.","show_covers_summary":"Covers","show_covers_view":"Keep the page without its tile","show_covers_view_desc":"The tile is switched off under “Summaries”.","show_partially_open_covers":"Partially open covers as a separate group","show_partially_open_covers_desc":"Neither fully open nor fully closed.","show_security_summary":"Security & windows","show_security_view":"Keep the page without its tile","show_security_view_desc":"The tile is switched off under “Summaries”.","hide_hidden_areas_in_security":"Hide hidden rooms here too","hide_hidden_areas_in_security_desc":"Otherwise their windows, doors and cameras stay visible here.","show_climate_summary":"Climate","show_climate_summary_desc":"Shows the climate summary card on the overview. Counts active thermostats and climate devices.","show_climate_view":"Keep the page without its tile","show_climate_view_desc":"The tile is switched off under “Summaries”.","show_battery_summary":"Batteries","show_battery_view":"Keep the page without its tile","show_battery_view_desc":"The tile is switched off under “Summaries”.","hide_mobile_app_batteries":"Hide phones and tablets","hide_mobile_app_batteries_desc":"Hides batteries from smartphones, tablets, and watches (Mobile App) from the battery overview and summary.","hide_battery_notes_entities":"Hide “Battery Notes” helpers","hide_battery_notes_entities_desc":"Hides helper entities created by the Battery Notes integration from the battery overview and summary.","show_area_in_battery_view":"Show the room on the tile","show_area_in_battery_view_desc":"Prefixes battery tile names in the battery view with the assigned area name.","group_batteries_by_areas":"Group by rooms","group_batteries_by_areas_desc":"Groups batteries within each status by area and adds a trailing No area group.","battery_critical_below":"Critical below","battery_low_below":"Low below","unavailable_batteries_bucket":"Count unavailable ones as","unavailable_batteries_bucket_desc":"Controls whether batteries with unavailable or non-numeric states default to the good or critical group.","show_weather":"Show weather card","show_weather_desc":"Shows the weather forecast card on the overview when a weather entity is available.","weather_sensors_desc":"Optional sensor row above the weather card. One line per sensor in the format entity|icon|unit|round.","show_energy":"Show energy dashboard","show_energy_desc":"Shows the energy distribution card on the overview when energy data is available.","show_energy_distribution_card":"Show energy distribution card","power_badge_entity":"Power usage","power_badge_none":"None","power_badge_entity_desc":"Shows the selected entity as an extra header badge, for example current household power usage.","agenda_calendar_entities":"Calendars","todos_entities":"Lists","waste_entities":"Sensors","select_entity":"Select entity...","add":"+ Add","favorites_desc":"Select entities to be shown as favorites below the summaries. Entities are displayed as tiles.","light_favorites":"Favorite lights","light_favorites_desc":"A separate block for your most important lights.","room_visibility":"Show rooms only in a certain state","room_visibility_desc":"Room views and navigation tabs are generated only while the configured entity has the expected state.","room_visibility_entity":"Entity ID","room_visibility_state":"Expected state","show_state":"Show state","hide_last_changed":"Hide last changed","group_by_floors":"Group by floors","group_by_floors_desc":"Groups areas on the overview by floors. When enabled, a separate section is created for each floor.","area_display_type":"Look","area_display_type_desc":"Sets the default display for all area cards. Picture mode uses the area picture configured in Home Assistant; areas without a picture remain compact.","area_display_type_compact":"Compact","area_display_type_picture":"Area picture","area_display_type_override":"Area card display","area_display_type_inherit":"Use global setting","area_display_type_no_picture":"This area has no picture. Its card remains compact when picture mode is selected.","show_switches_on_areas":"Show switches","show_switches_on_areas_desc":"One tap toggles all switches of the room. First hide what must never be switched.","show_alerts_on_areas":"Show alert icons","show_alerts_on_areas_desc":"For example for motion, moisture or heat.","show_locks_in_rooms":"Locks","show_locks_in_rooms_desc":"Shows locks (e.g. Nuki) in the respective room views. Locks always appear in the security overview regardless.","show_cover_controls_in_rooms":"Buttons for all covers of the room","show_cover_controls_in_rooms_desc":"Open, stop and close next to the heading.","show_automations_in_rooms":"Automations","show_automations_in_rooms_desc":"Shows automations assigned to the area in the respective room views.","show_scripts_in_rooms":"Scripts","show_scripts_in_rooms_desc":"Shows scripts assigned to the area in the respective room views.","show_vacuums_section_in_rooms":"Vacuums & mowers as a separate block","show_vacuums_section_in_rooms_desc":"Shows vacuums and lawn mowers in their own section instead of Misc.","show_switches_section_in_rooms":"Switches & outlets","show_switches_section_in_rooms_desc":"As a separate block instead of under “Other”.","show_helpers_section_in_rooms":"Helpers & controls","show_helpers_section_in_rooms_desc":"Selects, numbers, timers, buttons and similar.","show_sensors_section_in_rooms":"Detectors & sensors","show_sensors_section_in_rooms_desc":"Motion, water, smoke and similar as tiles with the last change.","camera_live_toggle":"Live video only on demand","camera_live_toggle_desc":"Shows a start/stop button instead of the normal Home Assistant camera card.","show_energy_in_rooms":"Power, water and gas","show_energy_in_rooms_desc":"Shows the area\'s power, energy, water, and gas sensors as a dedicated block in the respective room view.","show_ups_in_rooms":"UPS devices","show_ups_in_rooms_desc":"Automatically detects UPS devices and shows a block per device with battery level and related sensors in the respective room view. Sensors hidden via the \'no_dboard\' label or entity options are not included.","hide_grouped_climate_members":"Hide duplicate thermostats","hide_grouped_climate_members_desc":"Shows only the controlling entity when a group or Better Thermostat runs the device.","show_window_contacts_in_rooms":"Windows","show_window_contacts_in_rooms_desc":"Shows window contacts as badges in the respective room views.","show_door_contacts_in_rooms":"Doors","show_door_contacts_in_rooms_desc":"Shows door contacts as badges in the respective room views.","show_garage_door_contacts_in_rooms":"Garage doors","show_garage_door_contacts_in_rooms_desc":"Shows garage door contacts as badges in the respective room views.","show_climate_activity":"Color heating activity","show_climate_activity_desc":"Orange while heating, blue while cooling, grey when idle.","extended_tile_controls":"More controls below the tiles","extended_tile_controls_desc":"Hue for color lights, mode buttons for thermostats. Home Assistant 2026.11 or newer.","use_default_area_sort":"Use the order from Home Assistant","use_default_area_sort_desc":"The order set here is then ignored.","area_entity_settings_desc":"Drag rooms to the right place. Expand a room to set its entities, cameras and custom cards.","area_pin_nav":"Show in navigation","room_pins_desc":"Select entities to be shown first in their assigned rooms. Ideal for entities that are not automatically detected (e.g. weather stations, special sensors). <strong>Only entities with room assignment can be selected.</strong> These pins only appear in their respective room, not on the overview.","user_visibility":"Users","user_visibility_warning":"Display logic only: hidden views remain reachable by URL. Reload the dashboard after changes.","user_visibility_no_person_warning":"User accounts without a linked person cannot be selected and lose a view as soon as that view has a rule.","user_visibility_views":"Views and entry points","user_visibility_sections":"Overview sections","show_summary_views":"Lights, covers, security and batteries","show_summary_views_desc":"Without this option you open the pages through the tiles.","show_room_views":"Rooms","show_room_views_desc":"Without this option you open rooms through the room cards.","show_cctv_view":"Separate page for cameras (experimental)","show_cctv_view_desc":"All cameras, grouped by rooms.","cctv_show_activity":"Activity of the last 12 hours","cctv_show_activity_desc":"Motion, presence and doorbell.","show_maintenance_view":"Separate page for maintenance","show_maintenance_view_desc":"Updates, unavailable devices and empty batteries.","area_camera_streams_title":"go2rtc camera streams","area_camera_streams_help":"One stream per line: the go2rtc stream name (or a URL), optionally followed by “| Display name”. The streams appear in this room\'s camera block as WebRTC cards and need the custom:webrtc-camera card, but no camera entity. Further options such as hd_url can be set in YAML and are kept.","area_view_override_title":"Custom area view","area_view_override_help":"The YAML replaces the automatically generated view for this area. Title, path, and icon still come from the Home Assistant area.","area_view_override_remove":"Remove custom view","area_view_override_object_error":"YAML must produce a complete view object","hidden_section_headings":"Hide headings","hidden_section_headings_desc":"The content stays visible.","section_visibility":"Conditional section visibility","section_visibility_desc":"Only show a generated overview section when the selected entity matches the configured state.","hide_unavailable_entities":"Hide unavailable entities","hide_unavailable_entities_desc":"They come back on their own once they are available.","dense_section_placement":"Fill gaps between sections","dense_section_placement_desc":"This can change the order slightly.","hide_completed_todos":"Hide completed items","hide_completed_todos_desc":"Hides completed items in automatically generated to-do cards.","section_custom_content_desc":"Custom cards, sections, badges, and views are managed here in one place. The start page layout can place these items directly.","custom_content_weather_start_hint":"Add custom cards and sections under “Start page” → “Order & custom cards”.","section_custom_sections":"Custom Sections","custom_section_title_placeholder":"Section title (optional)","custom_section_icon_placeholder":"Icon (e.g. mdi:star)","add_card_to_section":"+ Add card","custom_cards_desc":"Heading and icon for the custom cards section on the dashboard. Leave empty for defaults.","video_tutorial":"Watch video tutorial","section_custom_badges":"Custom Badges","add_custom_badge":"+ Add new badge","custom_badges_help":"Add custom badges to the overview header (next to person chips).","section_custom_views":"Custom Views","add_custom_view":"+ Add new view","custom_views_help":"Create custom views with any cards. Tip: Create the view in a regular dashboard first, copy the YAML code, and paste it here.","custom_view_position_end":"Position: end of tab bar (default)","custom_view_position_after":"Position: after","add_custom_view_ref":"+ Reference view from dashboard","custom_views_ref_help":"Referenced views are loaded live from the source dashboard on every load. Strategy dashboards cannot be referenced.","ref_loading":"Loading dashboards ...","ref_no_dashboards":"No referenceable dashboards found","ref_select_dashboard":"Select dashboard ...","ref_select_view":"Select view ...","ref_view_untitled":"View","ref_default_dashboard":"Default dashboard","ref_dashboard_missing":"The referenced dashboard is missing or no longer referenceable","ref_valid":"Reference valid","ref_incomplete":"Select a dashboard and view","no_favorites":"No favorites added","no_room_pins":"No room pins added","no_results":"No results found","search_options":"Search options","search_options_placeholder":"Search settings, e.g. windows or waste","show_changed_only":"Show only options changed from the default","no_changed_options":"No options differ from the defaults.","search_yaml_only":"YAML only","no_room":"No room","no_custom_views":"No custom views created","no_custom_cards":"No custom cards created","no_custom_badges":"No custom badges created","no_areas":"No areas available","no_entities_in_area":"No entities found in this area","loading_entities":"Loading entities...","new_view":"New View","new_card":"New Card","title_placeholder":"Title","path_placeholder":"Path (e.g. my-view)","yaml_placeholder":"Paste YAML code here...","card_title_placeholder":"Dashboard heading (optional)","card_editor_title_label":"Editor name","card_editor_title_placeholder":"Card name (editor only)","card_dashboard_title_label":"Dashboard heading","card_editor_title_help":"This name only helps with finding and sorting the card. It is not shown on the dashboard.","edit_card_with_ha_editor":"Edit card with HA editor","yaml_valid":"YAML valid","area_custom_cards_title":"Custom Cards","area_custom_cards_help":"Custom cards, tiles, and complete sections for this room view. Shown in addition to the automatic sections.","area_custom_card_new":"New card/section","area_custom_card_add_yaml":"+ Add YAML/section","area_custom_card_add_picker":"+ Choose card","area_custom_card_position":"Placement","area_custom_card_position_top":"Top (before auto sections)","area_custom_card_position_bottom":"Bottom (after auto sections)","area_custom_card_mode":"Input mode","area_custom_card_mode_yaml":"YAML (free-form)","area_custom_card_mode_tile":"Tile (guided)","area_custom_card_mode_section":"Section (YAML)","area_custom_card_entity":"Entity","area_custom_card_entity_select":"Select entity...","move_up":"Move up","move_down":"Move down","domain_lights":"Lighting","domain_climate":"Climate","domain_covers":"Blinds & Covers","domain_covers_curtain":"Curtains","domain_covers_window":"Windows, Doors & Gates","domain_media_player":"Media","domain_scenes":"Scenes","domain_vacuum":"Vacuums and lawn mowers","domain_fan":"Fans","domain_switches":"Switches","domain_locks":"Locks","domain_badges":"Room Badges","badges_additional":"Additional Badges","badges_add":"Add","badges_select_entity":"Select entity...","badges_remove":"Remove","badges_show_name":"Show entity name on badge","badges_name_short":"Name","weather_start_order":"Weather Start Layout Order","weather_start_order_desc":"Drag and drop the blocks to set their order on the weather start page. Hidden blocks are preserved.","weather_start_stack_warning":"Several blocks are appended to the same column. Check the resulting height on mobile devices.","weather_start_responsive_warning":"{count} nested grids use fixed columns. Prefer grid_options for responsive layouts.","weather_start_block_expand":"Customize block","weather_start_block_yaml_desc":"Enter one or more card configs as YAML. If set, replaces the auto-generated content of this block.","weather_start_card_yaml_desc":"Edit the card YAML, for example entity ID, name, icon, color, or other Lovelace options.","weather_start_section_cards_desc":"Edit the cards in this section. The section itself is placed in the layout order.","weather_start_add_content_desc":"Add content to the weather start page","weather_start_add_card":"+ Card on start page","weather_start_add_summaries":"+ Summaries","weather_start_add_section":"+ Section on start page","weather_start_add_area":"Add area...","weather_start_add_floor":"Add floor...","weather_start_summary_size":"Size","weather_start_summary_size_mini":"Small","weather_start_summary_size_normal":"Normal","weather_start_stack_with_previous":"Show below previous block in the same column","weather_start_block_title":"Heading","weather_start_block_title_placeholder":"Default heading","remove":"Remove","weather_start_block_reset":"Reset to default","show_cameras_in_security":"Cameras","show_cameras_in_security_desc":"As small still images on the security page.","show_camera_view":"Enable camera view (CCTV) — experimental","show_camera_view_desc":"Under active development, details may still change. Generates a dedicated camera view: live picture, spotlight, PTZ controls and recordings link (Reolink) per camera.","show_camera_events":"Show LLM Vision event timelines","show_camera_events_desc":"Person/animal/vehicle timelines at the end of the camera view (requires LLM Vision + llmvision-card). Note: the card re-fetches its events on every state change — on busy systems this can create noticeable load.","show_cameras_in_rooms":"Cameras","show_cameras_in_rooms_desc":"Shows cameras assigned to the area in the respective room views. Disable to keep cameras out of the dashboard without hiding them globally.","start_camera_stream":"Start live stream","stop_camera_stream":"Stop live stream","custom_sections_desc":"Declare your own overview section blocks — just copy the complete section code (type: grid + cards) from any dashboard and paste it. Heading (heading card) and visibility are controlled directly in the YAML. The section key works in Section Order, as a target section for custom cards and in visibility rules.","show_maintenance_summary":"Show maintenance summary — experimental","show_maintenance_summary_desc":"Adds a “Maintenance” tile with its own subview (/maintenance): pending updates, unavailable devices, critical batteries and HA repairs (HA 2026.3+, admins only).","show_maintenance_activity":"History of the last 24 hours","show_maintenance_activity_desc":"Only for devices currently listed on the page.","design_desc":"Theme and background image for all views of the dashboard. Custom views that set their own theme/background in YAML keep their setting.","diagnostics_no_state":"Registered without a state","diagnostics_disabled":"Disabled entity","diagnostics_unknown":"Unknown state","diagnostics_severity_error":"Errors","diagnostics_severity_warning":"Warnings","diagnostics_severity_info":"Notes","diagnostics_house_mode_unconfigured":"House mode block has no selected entity","diagnostics_layout_reference":"Layout references a missing custom block","diagnostics_room_override":"Custom room layout replaces generated room sections. Room options only apply where the custom layout uses them.","diagnostics_camera_preload":"Camera preloading is enabled and automatic pause explicitly disabled. This may increase load; stream usage has not been measured.","camera_pause_when_hidden":"Pause live video while it is not visible","camera_pause_when_hidden_desc":"Resumes when you return. Does not apply to WebRTC cards.","diagnostics_navigation_target":"Relative navigation target is not generated by this configuration","diagnostics_redundant_exclusion":"Already hidden by Home Assistant data (label, category, hidden, or controlled by a group) – this list entry is not needed","diagnostics_area_sensor_missing":"Room temperature/humidity sensor from the area settings has no state and the room has no other suitable sensor – no room badge is shown","diagnostics_area_sensor_hidden":"Room temperature/humidity sensor from the area settings is hidden or disabled in Home Assistant and the room has no other suitable sensor – no room badge is shown","diagnostics_area_sensor_override":"Room temperature/humidity sensor is hidden on the dashboard (category or hidden list) but still shown as room badge because it is assigned in the area settings","diagnostics_area_sensor_label":"Room temperature/humidity sensor from the area settings has the no_dboard label (on the entity or its device) and the room has no other suitable sensor – no room badge is shown","diagnostics_area_sensor_replaced":"Room temperature/humidity sensor from the area settings is not shown (no_dboard label, hidden, or no state); another visible sensor of the room is used automatically","diagnostics_area_sensor_unassigned":"No temperature/humidity sensor is assigned to this room in the Home Assistant area settings, so it gets no room badge; a possible sensor is shown here – assign it in the area settings to display it","diagnostics_option_label_excluded":"Entity has the no_dboard label and is not shown on this dashboard","camera_renderer":"Camera renderer","overview_sections_desc":"A section appears only when there are matching entities. Move it under “Order & custom cards”.","header_badges":"Badges in the header","show_windows_summary":"Open windows","show_windows_summary_desc":"Only without the “Security & windows” tile, which already names open windows.","show_maintenance_tile":"Maintenance","show_maintenance_tile_desc":"Counts pending updates, unavailable devices and critical batteries. Opens the maintenance view.","show_climate_air_quality":"Warn about humidity and CO₂","show_climate_air_quality_desc":"Shows sensors while they are above the threshold.","climate_humidity_threshold":"Humidity above","climate_co2_threshold":"CO₂ above","show_energy_view":"Energy page","show_energy_view_desc":"Top consumers plus power, water and gas per room.","show_media_section":"Show active media players","show_activity_section":"Show recent activity","quick_actions":"Quick actions","no_quick_actions":"No quick actions added","quick_actions_desc":"Scenes, scripts, buttons and automations run with one tap; other entities are toggled. The bar appears on the overview as soon as one entity is added.","remove_entity":"Remove entity","panel_desc_overviewSections":"Important now, weather, waste, calendar and more","panel_desc_sectionOrder":"Move blocks and add your own cards","panel_desc_summaries":"Alarm, lock, lights, batteries: pick and sort","panel_desc_favorites":"What you want to reach with one tap","panel_desc_areas":"Sort, hide and adjust each room","panel_desc_areaOptions":"Applies to all rooms","panel_desc_roomPins":"Important entities at the top of a room","panel_desc_customContent":"With YAML or from another dashboard","panel_desc_diagnostics":"Find missing entities and errors","group_start":"Start page","group_rooms":"Rooms","group_pages":"Pages","group_general":"General","panel_header":"House status & header","panel_desc_header":"Clock, power, alarm system and house mode","panel_summaries":"Status tiles","panel_overviewSections":"Sections","panel_favorites":"Favorites & quick actions","panel_sectionOrder":"Order & custom cards","panel_areas":"Set up rooms","panel_areaCards":"Room cards on the start page","panel_desc_areaCards":"Floors, look and buttons of the cards","panel_areaOptions":"Content of room pages","panel_roomPins":"Room pins","panel_navigation":"Navigation","panel_desc_navigation":"Which pages appear in the top bar","panel_lightsPage":"Lights","panel_desc_lightsPage":"Grouping and sorting","panel_coversPage":"Covers","panel_desc_coversPage":"Grouping and partially open covers","panel_securityPage":"Security & cameras","panel_desc_securityPage":"Activity, cameras and extra entities","panel_climatePage":"Climate","panel_desc_climatePage":"Humidity and CO₂ warnings","panel_batteryPage":"Batteries & maintenance","panel_desc_batteryPage":"Thresholds, groups and updates","panel_design":"Design","panel_desc_design":"Theme, background and columns","panel_visibility":"Who sees what","panel_desc_visibility":"Pages and sections per user, rooms by state","panel_customContent":"Custom badges & pages","panel_diagnostics":"Check dashboard","arrangement":"Arrangement","tiles_per_row":"Tiles per row","search_block":"Search","camera_page":"Camera page","maintenance_page":"Maintenance page","room_contacts":"Contacts as badges at the top of the room","tile_controls":"Tile controls","camera_images":"Camera images","changed_only":"Changed only","summaries_desc":"Switch on what you want to see and drag the tiles into your order.","room_blocks_desc":"These blocks appear only when the room has matching devices. Lights, climate, covers and media are always included.","show_alarm_tile":"Alarm system","show_lock_tiles":"Door locks","alarm_tile_hint":"Pick the alarm system under “House status & header”.","status_tile_entities":"More tiles","status_tile_entities_desc":"For example a garage door, wallbox or heating.","header_badges_desc":"Persons, now playing and updates are under “Sections”.","placement_off":"Do not show","placement_header":"In the header","placement_status":"In the house status","placement_section":"As a section","placement_both":"In both places","placement_maintenance":"Updates & maintenance","alert_danger":"Smoke, gas and water","alert_danger_desc":"As soon as a detector reports it.","alert_weather":"Weather warnings","alert_weather_desc":"With the DWD, NINA or Meteoalarm integration.","alert_rain_windows":"Open windows in the rain","alert_rain_windows_desc":"Based on the weather or a rain sensor.","alert_waste":"Waste reminder","alert_waste_desc":"From 4 pm the day before until noon on the day.","alert_appliances":"Appliances","alert_appliances_desc":"Shows what is running and what is finished.","appliance_entities":"Devices","appliance_entities_auto":"Automatic: devices with a status such as “running” and “finished”","agenda_calendar_entities_auto":"Automatic: all calendars","todos_entities_auto":"Automatic: all to-do lists","waste_entities_auto":"Automatic: sensors of “Waste Calendar”","no_security_extra_entities":"None selected","no_light_favorites":"No lights selected","add_entity":"Add …","no_more_entities":"No more available","presets":"Quick start","preset_simple":"Simple","preset_simple_desc":"House status and “Important now”, otherwise only the basics.","preset_full":"Show everything","preset_full_desc":"Also calendar, media, energy and more in the rooms."}}');var i=a.t(o,2);const s=(0,a(3401).Rv)(i,{de:()=>a.e(325).then(()=>a.t(8935,19)),hu:()=>a.e(177).then(()=>a.t(1179,19)),pl:()=>a.e(488).then(()=>a.t(8280,19)),ru:()=>a.e(215).then(()=>a.t(2153,19))})}}]);