import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import {FaBirthdayCake, FaVenusMars, FaPhone, FaUserMd, FaShieldAlt } from "react-icons/fa";
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Sidebar component
const Sidebar = ({ patients, selectedId, onSelect }) => (
  <div
    style={{
      width: "275px",
      background: "#fff",
      borderRadius: "12px",
      padding: "12px 0",
      boxShadow: "0 2px 8px rgba(0,0,0,0.09)",
      marginRight: "32px",
      height: "630px",
      overflowY: "auto",
    }}
  >
    <h2 style={{ fontSize: "22px", margin: "15px 0 6px 20px" }}>Patients</h2>
    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {patients.map((p) => (
        <li
          key={p.phone_number}
          onClick={() => onSelect(p.id)}
          style={{
            padding: "10px 20px",
            background: selectedId === p.id ? "#e9ebfd" : "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            borderLeft: selectedId === p.id ? "6px solid #7C83FD" : "6px solid transparent",
            marginBottom: "2px",
            transition: "background 0.2s",
          }}
        >
          <img
            src={p.profile_picture}
            alt={p.name}
            style={{ width: 38, height: 38, borderRadius: "50%", marginRight: 15, objectFit: "cover" }}
            onError={(e) => {
              // fallback if broken image url
              e.currentTarget.src = "https://via.placeholder.com/120?text=No+Image";
            }}
          />
          <div>
            <div style={{ fontWeight: "bold", color: "#291c49" }}>{p.name}</div>
            <div style={{ fontSize: "13px", color: "#888" }}>{p.gender}, {p.age}</div>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

// Main component
const GraphChart = () => {
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  // Load patients ONCE and compute age — NORMALIZE data
  useEffect(() => {
    const auth = btoa("coalition:skills-test");
    fetch("https://fedskillstest.coalitiontechnologies.workers.dev", {
      headers: { Authorization: `Basic ${auth}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        // Defensive: ensure data is array
        const arr = Array.isArray(data) ? data : [];
        const normalized = arr.map((p, index) => {
          const dob = p.date_of_birth ? new Date(p.date_of_birth) : null;
          const age = dob ? new Date().getFullYear() - dob.getFullYear() : "—";
          return {
            ...p,
            id: index + 1, // coerce to number
            age,
          };
        });

        console.log("normalized patients:", normalized);
        setPatients(normalized);
        setSelectedId(normalized.length > 0 ? normalized[0].id : null);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setPatients([]);
        setSelectedId(null);
      });
  }, []);

  // For debugging: log whenever selected changes
  useEffect(() => {
    console.log("selectedId:", selectedId);
    const sel = patients.find((p) => p.id === selectedId);
    console.log("selectedPatient:", sel);
  }, [selectedId, patients]);

  // Find selected patient (both are numbers)
  const selectedPatient = patients.find((p) => p.id === selectedId);

  // Build graph labels/datasets ONLY when patient selected
  let chartLabels = [];
  let chartData = [];
  if (selectedPatient && Array.isArray(selectedPatient.diagnosis_history)) {
    chartLabels = selectedPatient.diagnosis_history.map((d) => d.month);
    chartData = [
      {
        label: "Systolic",
        data: selectedPatient.diagnosis_history.map((d) => d.blood_pressure.systolic.value),
        borderColor: "#D16BA5",
        backgroundColor: "#D16BA5",
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 4,
      },
      {
        label: "Diastolic",
        data: selectedPatient.diagnosis_history.map((d) => d.blood_pressure.diastolic.value),
        borderColor: "#7C83FD",
        backgroundColor: "#7C83FD",
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 4,
      },
    ];
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: { mode: "index", intersect: false },
    },
    layout: {
      padding: { top: 30, left: 10, right: 10, bottom: 0 },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 60,
        max: 180,
        ticks: { stepSize: 20, color: "#8c8daa", font: { size: 14 } },
        grid: { color: "#ded2f5", lineWidth: 2 },
      },
      x: {
        ticks: { color: "#8c8daa", font: { size: 14 } },
        grid: { display: false },
      },
    },
  };

  return (
    <div
      style={{
        display: "flex",
        background: "#f5f1fc",
        padding: "30px",
        fontFamily: "Inter, Arial, sans-serif",
        borderRadius: "16px",
        border: "2px solid #d16ba5",
        boxShadow: "0 2px 14px rgba(209,107,165,0.08)",
        margin: "20px auto",
        maxWidth: "1200px",
        minHeight: "670px",
      }}
    >
      {/* Sidebar List */}
      <Sidebar patients={patients} selectedId={selectedId} onSelect={setSelectedId} />

      {/* Main right half */}
      <div style={{ flex: 2, display: "flex" }}>

        {/* Chart */}
<div
  style={{
    flex: 2,
    background: "#fff",
    borderRadius: "12px",
    padding: "28px 35px 24px 24px",
    marginRight: "26px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    minHeight: "350px", // ✅ make container taller
    minWidth: "500px"
  }}
>
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
    <h3 style={{ color: "#3c3450", margin: 0, fontWeight: 700, fontSize: "21px" }}>Blood Pressure</h3>
    <div style={{ color: "#6973a7", fontWeight: 500 }}>Last 6 months ▼</div>
  </div>

  <div style={{ display: "flex", alignItems: "stretch" }}>
    {/* Chart area */}
    <div style={{ flex: 2, minHeight: "350px" }}> 
      {selectedPatient ? (
        <Line
          data={{ labels: chartLabels, datasets: chartData }}
          options={{
            ...chartOptions,
            maintainAspectRatio: false, // ✅ allows chart to grow freely
          }}
          height={350} // ✅ explicit height
        />
      ) : (
        <div style={{ padding: 20 }}>No patient selected or patient has no diagnosis data.</div>
      )}
    </div>

         {/* <div
          style={{
            flex: 2,
            background: "#fff",
            borderRadius: "12px",
            padding: "28px 35px 24px 24px",
            marginRight: "26px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ color: "#3c3450", margin: 0, fontWeight: 700, fontSize: "21px" }}>Blood Pressure</h3>
            <div style={{ color: "#6973a7", fontWeight: 500 }}>Last 6 months ▼</div>
          </div>

          <div style={{ display: "flex", alignItems: "stretch" }}>
            <div style={{ flex: 2 }}>
              {selectedPatient ? (
                <Line data={{ labels: chartLabels, datasets: chartData }} options={chartOptions} />
              ) : (
                <div style={{ padding: 20 }}>No patient selected or patient has no diagnosis data.</div>
              )}
            </div> */}

            {/* Legend summary */}

            <div style={{ flex: 1, paddingLeft: "40px", background: "transparent" }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: "14px" }}>
                <span style={{ width: 16, height: 16, background: "#D16BA5", borderRadius: "50%", display: "inline-block", marginRight: 8 }}></span>
                <span style={{ fontWeight: 700, color: "#D16BA5" }}>Systolic</span>
              </div>
              <span style={{ color: "#6973a7", fontWeight: 500, display: "block", marginBottom: 16 }}>▲ Higher than Average</span>
              <hr style={{ margin: "22px 0", opacity: 0.5 }} />
              <div style={{ display: "flex", alignItems: "center", marginBottom: "14px" }}>
                <span style={{ width: 16, height: 16, background: "#7C83FD", borderRadius: "50%", display: "inline-block", marginRight: 8 }}></span>
                <span style={{ fontWeight: 700, color: "#7C83FD" }}>Diastolic</span>
              </div>
              <span style={{ color: "#6973a7", fontWeight: 500, display: "block" }}>▼ Lower than Average</span>
            </div>
          </div>
        </div>

        {/* Patient Profile */}
        <div
          style={{
            flex: 1,
            background: "#fff",
            borderRadius: "12px",
            padding: "30px 25px 15px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            textAlign: "center",
            marginLeft: "5px",
            minWidth: 320,
          }}
        >
          {selectedPatient ? (
            <div
  style={{
    background: "#f9f9fc",
    borderRadius: "18px",
    boxShadow: "0 2px 12px rgba(50,50,130,0.08)",
    padding: "38px 28px 30px",
    maxWidth: "340px",
    margin: "0 auto",
    textAlign: "center",
    border: "1.5px solid #e8eaf9",
  }}
>
  <img
    src={selectedPatient.profile_picture}
    alt={selectedPatient.name}
    style={{
      width: "120px",
      height: "120px",
      borderRadius: "50%",
      objectFit: "cover",
      marginBottom: "18px",
      border: "3px solid #e6e8f5",
    }}
  />
  <div style={{ fontWeight: 700, fontSize: "1.65em", color: "#1c2340", marginBottom: 20 }}>
    {selectedPatient.name}
  </div>
  <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "left" }}>
    <li style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
      <FaBirthdayCake style={{ color: "#6271c4", fontSize: 22, minWidth: 24, marginRight: 15 }} />
      <div>
        <div style={{ color: "#adb3c8", fontWeight: 600, fontSize: 13 }}>Date Of Birth</div>
        <div style={{ fontWeight: 500, color: "#222", fontSize: "1.09em" }}>
          {selectedPatient.date_of_birth}
        </div>
      </div>
    </li>
    <li style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
      <FaVenusMars style={{ color: "#6271c4", fontSize: 22, minWidth: 24, marginRight: 15 }} />
      <div>
        <div style={{ color: "#adb3c8", fontWeight: 600, fontSize: 13 }}>Gender</div>
        <div style={{ fontWeight: 500, color: "#222", fontSize: "1.09em" }}>
          {selectedPatient.gender}
        </div>
      </div>
    </li>
    <li style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
      <FaPhone style={{ color: "#6271c4", fontSize: 22, minWidth: 24, marginRight: 15 }} />
      <div>
        <div style={{ color: "#adb3c8", fontWeight: 600, fontSize: 13 }}>Contact Info</div>
        <div style={{ fontWeight: 500, color: "#222", fontSize: "1.09em" }}>
          {selectedPatient.phone_number}
        </div>
      </div>
    </li>
    <li style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
      <FaUserMd style={{ color: "#6271c4", fontSize: 22, minWidth: 24, marginRight: 15 }} />
      <div>
        <div style={{ color: "#adb3c8", fontWeight: 600, fontSize: 13 }}>Emergency Contact</div>
        <div style={{ fontWeight: 500, color: "#222", fontSize: "1.09em" }}>
          {selectedPatient.emergency_contact}
        </div>
      </div>
    </li>
    <li style={{ display: "flex", alignItems: "center" }}>
      <FaShieldAlt style={{ color: "#6271c4", fontSize: 22, minWidth: 24, marginRight: 15 }} />
      <div>
        <div style={{ color: "#adb3c8", fontWeight: 600, fontSize: 13 }}>Insurance Provider</div>
        <div style={{ fontWeight: 500, color: "#6271c4", fontSize: "1.09em" }}>
          {selectedPatient.insurance_type}
        </div>
      </div>
    </li>
  </ul>
</div>
          ) : (
            <div>Select a patient</div>
          )}
        </div>
      </div>

      {/* DEBUG PANEL (remove in production) */}
      <div style={{ position: "fixed", right: 12, bottom: 12, background: "#fff", padding: 12, borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.12)", maxWidth: 360 }}>
        <div style={{ fontSize: 12, color: "#666", marginBottom: 6 }}>Debug</div>
        <div style={{ fontSize: 13 }}>patients: {patients.length}</div>
        <div style={{ fontSize: 13 }}>selectedId: {String(selectedId)}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: "#444" }}>
          {selectedPatient ? (
            <div>
              <div style={{ fontWeight: 700 }}>{selectedPatient.name}</div>
              <div style={{ fontSize: 12 }}>{selectedPatient.phone_number}</div>
            </div>
          ) : (
            <div style={{ fontSize: 12, color: "#999" }}>No selected patient</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GraphChart;



























// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//     Chart as ChartJS,
//     CategoryScale,
//     LinearScale,
//     PointElement,
//     LineElement,
//     Title,
//     Tooltip,
//     Legend,
// } from "chart.js";
// import { Line } from "react-chartjs-2";

// ChartJS.register(
//     CategoryScale,
//     LinearScale,
//     PointElement,
//     LineElement,
//     Title,
//     Tooltip,
//     Legend
// );

// const GraphChart = () => {
//     const [patient, setPatient] = useState(null);
//     const [labels, setlabels] = useState([]);


//     useEffect(() => {
//         const auth = btoa("coalition:skills-test");

//         fetch("https://fedskillstest.coalitiontechnologies.workers.dev", {
//             method: "GET",
//             headers: { Authorization: `Basic ${auth}` }
//         })
//             .then(res => res.json())
//             .then(data => {
//                 const patient = data[0]; // Emily Williams

//                 const labels = patient.diagnosis_history.map(d => d.month);

//                 const systolic = patient.diagnosis_history.map(d => d.blood_pressure.systolic.value);
//                 const diastolic = patient.diagnosis_history.map(d => d.blood_pressure.diastolic.value);
//                 console.log("data")
//                 setlabels(labels);

//                 setPatient({
//                     ...patient,
//                     datasets: [
//                         {
//                             label: "Systolic",
//                             data: systolic,
//                             borderColor: "#D16BA5",
//                             backgroundColor: "#D16BA5",
//                             borderWidth: 3,
//                             tension: 0.4,
//                             pointRadius: 6
//                         },
//                         {
//                             label: "Diastolic",
//                             data: diastolic,
//                             borderColor: "#7C83FD",
//                             backgroundColor: "#7C83FD",
//                             borderWidth: 3,
//                             tension: 0.4,
//                             pointRadius: 6
//                         }
//                     ]
//                 });
//             })
//             .catch(err => console.log("Error:", err));
//     }, []);


//     if (!patient) return <p style={{ padding: "20px" }}>Loading...</p>;

//     // const systolicData = patient.diagnosis_history.map(
//     //     (d) => d.blood_pressure.systolic.value
//     // );
//     // const diastolicData = patient.diagnosis_history.map(
//     //     (d) => d.blood_pressure.diastolic.value
//     // );

//     // const data = {
//     //     labels,
//     //     datasets: patient,
//     // };

//     const options = {
//         responsive: true,
//         plugins: {
//             legend: { display: false },
//             title: { display: false },
//             tooltip: { mode: "index", intersect: false },
//         },
//         layout: {
//             padding: {
//                 top: 30,
//                 left: 10,
//                 right: 10,
//                 bottom: 0,
//             },
//         },
//         scales: {
//             y: {
//                 beginAtZero: false,
//                 min: 60,
//                 max: 180,
//                 ticks: {
//                     stepSize: 20,
//                     color: "#8c8daa",
//                     font: { size: 14, family: "Inter, Arial, sans-serif" },
//                 },
//                 grid: {
//                     color: "#ded2f5",
//                     lineWidth: 2,
//                 },
//             },
//             x: {
//                 ticks: {
//                     color: "#8c8daa",
//                     font: { size: 14, family: "Inter, Arial, sans-serif" },
//                 },
//                 grid: { display: false },
//             },
//         },
//     };

//     return (
//         <div
//             style={{
//                 display: "flex",
//                 background: "#f5f1fc",
//                 padding: "30px",
//                 fontFamily: "Inter, Arial, sans-serif",
//                 borderRadius: "16px",
//                 border: "2px solid #d16ba5",
//                 boxShadow: "0 2px 14px rgba(209,107,165,0.08)",
//                 margin: "20px auto",
//                 maxWidth: "900px",
//             }}
//         >
//             {/* Chart Section */}
//             <div
//                 style={{
//                     flex: 2,
//                     background: "#fff",
//                     borderRadius: "12px",
//                     padding: "28px 35px 24px 24px",
//                     marginRight: "26px",
//                     boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
//                 }}
//             >
//                 <div
//                     style={{
//                         display: "flex",
//                         justifyContent: "space-between",
//                         alignItems: "center",
//                         marginBottom: "12px",
//                     }}
//                 >
//                     <div>
//                         <h3
//                             style={{
//                                 color: "#3c3450",
//                                 margin: 0,
//                                 fontWeight: 700,
//                                 fontSize: "21px",
//                             }}
//                         >
//                             Blood Pressure
//                         </h3>
//                     </div>
//                     <div style={{ color: "#6973a7", fontWeight: 500 }}>
//                         Last 6 months ▼
//                     </div>
//                 </div>
//                 <div style={{ display: "flex", alignItems: "stretch" }}>
//                     <div style={{ flex: 2 }}>
//                         <Line data={{ labels, datasets: patient.datasets }} options={options} />
//                     </div>
//                     {/* Summary Side Card */}
//                     <div style={{ flex: 1, paddingLeft: "40px", background: "transparent" }}>
//                         <div style={{ display: "flex", alignItems: "center", marginBottom: "14px" }}>
//                             <span style={{
//                                 width: 16,
//                                 height: 16,
//                                 background: "#D16BA5",
//                                 borderRadius: "50%",
//                                 display: "inline-block",
//                                 marginRight: 8,
//                             }}></span>
//                             <span style={{ fontWeight: 700, color: "#D16BA5" }}>Systolic</span>
//                         </div>
//                         {/* <h1 style={{ color: "#3c3450", fontSize: "44px", margin: "8px 0" }}>{systolicData[systolicData.length - 1]}</h1> */}
//                         <span style={{ color: "#6973a7", fontWeight: 500, display: "block", marginBottom: 16 }}>▲ Higher than Average</span>
//                         <hr style={{ margin: "22px 0", opacity: 0.5 }} />
//                         <div style={{ display: "flex", alignItems: "center", marginBottom: "14px" }}>
//                             <span style={{
//                                 width: 16,
//                                 height: 16,
//                                 background: "#7C83FD",
//                                 borderRadius: "50%",
//                                 display: "inline-block",
//                                 marginRight: 8,
//                             }}></span>
//                             <span style={{ fontWeight: 700, color: "#7C83FD" }}>Diastolic</span>
//                         </div>
//                         {/* <h1 style={{ color: "#3c3450", fontSize: "44px", margin: "8px 0" }}>{diastolicData[diastolicData.length - 1]}</h1> */}
//                         <span style={{ color: "#6973a7", fontWeight: 500, display: "block" }}>▼ Lower than Average</span>
//                     </div>
//                 </div>
//             </div>
//             {/* Profile Card */}
//             <div
//                 style={{
//                     flex: 1,
//                     background: "#fff",
//                     borderRadius: "12px",
//                     padding: "20px",
//                     boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
//                     textAlign: "center",
//                 }}
//             >
//                 <img
//                     src={patient.profile_picture}
//                     alt={patient.name}
//                     style={{
//                         width: "120px",
//                         height: "120px",
//                         borderRadius: "50%",
//                         objectFit: "cover",
//                         marginBottom: "15px",
//                     }}
//                 />
//                 <h2 style={{ margin: "10px 0 5px", color: "#333" }}>{patient.name}</h2>
//                 <div
//                     style={{
//                         textAlign: "left",
//                         marginTop: "20px",
//                         color: "#555",
//                         fontSize: "14px",
//                         lineHeight: "1.8",
//                     }}
//                 >
//                     <p>
//                         <b>Date Of Birth:</b> {patient.date_of_birth}
//                     </p>
//                     <p>
//                         <b>Gender:</b> {patient.gender}
//                     </p>
//                     <p>
//                         <b>Contact Info:</b> {patient.phone_number}
//                     </p>
//                     <p>
//                         <b>Emergency Contact:</b> {patient.emergency_contact}
//                     </p>
//                     <p>
//                         <b>Insurance Provider:</b> {patient.insurance_type}
//                     </p>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default GraphChart;
