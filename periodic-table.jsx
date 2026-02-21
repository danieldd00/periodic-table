"use client";

import { useState, useEffect, useCallback, useMemo, useRef, memo } from "react";
import * as THREE from "three";

// ─── ELEMENT DATA (all 118 elements) ───────────────────────────────────────
const CAT = {
  AM: "Alkali Metal",
  AEM: "Alkaline Earth Metal",
  TM: "Transition Metal",
  PTM: "Post-Transition Metal",
  M: "Metalloid",
  RNM: "Reactive Nonmetal",
  NG: "Noble Gas",
  L: "Lanthanide",
  A: "Actinide",
  U: "Unknown",
};
const PHASE = { S: "Solid", L: "Liquid", G: "Gas", U: "Unknown" };

// Compact: [Z, sym, name, mass, group, period, cat, block, phase, eConfig, density, mp, bp, eneg, year, discoverer, shells]
const RAW = [
  [1, "H", "Hydrogen", 1.008, 1, 1, "RNM", "s", "G", "1s¹", 0.00009, -259.16, -252.87, 2.2, 1766, "Cavendish", [1]],
  [2, "He", "Helium", 4.003, 18, 1, "NG", "s", "G", "1s²", 0.000179, null, -268.93, null, 1868, "Janssen & Lockyer", [2]],
  [3, "Li", "Lithium", 6.941, 1, 2, "AM", "s", "S", "[He] 2s¹", 0.534, 180.54, 1342, 0.98, 1817, "Arfwedson", [2, 1]],
  [4, "Be", "Beryllium", 9.012, 2, 2, "AEM", "s", "S", "[He] 2s²", 1.85, 1287, 2470, 1.57, 1798, "Vauquelin", [2, 2]],
  [5, "B", "Boron", 10.81, 13, 2, "M", "p", "S", "[He] 2s² 2p¹", 2.34, 2075, 4000, 2.04, 1808, "Gay-Lussac & Thénard", [2, 3]],
  [6, "C", "Carbon", 12.011, 14, 2, "RNM", "p", "S", "[He] 2s² 2p²", 2.267, 3550, 4027, 2.55, null, "Ancient", [2, 4]],
  [7, "N", "Nitrogen", 14.007, 15, 2, "RNM", "p", "G", "[He] 2s² 2p³", 0.0013, -210.1, -195.79, 3.04, 1772, "Rutherford", [2, 5]],
  [8, "O", "Oxygen", 15.999, 16, 2, "RNM", "p", "G", "[He] 2s² 2p⁴", 0.00143, -218.79, -182.96, 3.44, 1774, "Priestley & Scheele", [2, 6]],
  [9, "F", "Fluorine", 18.998, 17, 2, "RNM", "p", "G", "[He] 2s² 2p⁵", 0.0017, -219.67, -188.12, 3.98, 1886, "Moissan", [2, 7]],
  [10, "Ne", "Neon", 20.18, 18, 2, "NG", "p", "G", "[He] 2s² 2p⁶", 0.0009, -248.59, -246.08, null, 1898, "Ramsay & Travers", [2, 8]],
  [11, "Na", "Sodium", 22.99, 1, 3, "AM", "s", "S", "[Ne] 3s¹", 0.97, 97.72, 883, 0.93, 1807, "Davy", [2, 8, 1]],
  [12, "Mg", "Magnesium", 24.305, 2, 3, "AEM", "s", "S", "[Ne] 3s²", 1.74, 650, 1090, 1.31, 1755, "Black", [2, 8, 2]],
  [13, "Al", "Aluminium", 26.982, 13, 3, "PTM", "p", "S", "[Ne] 3s² 3p¹", 2.7, 660.32, 2519, 1.61, 1825, "Ørsted", [2, 8, 3]],
  [14, "Si", "Silicon", 28.086, 14, 3, "M", "p", "S", "[Ne] 3s² 3p²", 2.33, 1414, 3265, 1.9, 1824, "Berzelius", [2, 8, 4]],
  [15, "P", "Phosphorus", 30.974, 15, 3, "RNM", "p", "S", "[Ne] 3s² 3p³", 1.82, 44.15, 280.5, 2.19, 1669, "Brand", [2, 8, 5]],
  [16, "S", "Sulfur", 32.06, 16, 3, "RNM", "p", "S", "[Ne] 3s² 3p⁴", 2.07, 115.21, 444.6, 2.58, null, "Ancient", [2, 8, 6]],
  [17, "Cl", "Chlorine", 35.45, 17, 3, "RNM", "p", "G", "[Ne] 3s² 3p⁵", 0.0032, -101.5, -34.04, 3.16, 1774, "Scheele", [2, 8, 7]],
  [18, "Ar", "Argon", 39.948, 18, 3, "NG", "p", "G", "[Ne] 3s² 3p⁶", 0.0018, -189.34, -185.85, null, 1894, "Rayleigh & Ramsay", [2, 8, 8]],
  [19, "K", "Potassium", 39.098, 1, 4, "AM", "s", "S", "[Ar] 4s¹", 0.86, 63.38, 759, 0.82, 1807, "Davy", [2, 8, 8, 1]],
  [20, "Ca", "Calcium", 40.078, 2, 4, "AEM", "s", "S", "[Ar] 4s²", 1.55, 842, 1484, 1.0, 1808, "Davy", [2, 8, 8, 2]],
  [21, "Sc", "Scandium", 44.956, 3, 4, "TM", "d", "S", "[Ar] 3d¹ 4s²", 2.99, 1541, 2836, 1.36, 1879, "Nilson", [2, 8, 9, 2]],
  [22, "Ti", "Titanium", 47.867, 4, 4, "TM", "d", "S", "[Ar] 3d² 4s²", 4.54, 1668, 3287, 1.54, 1791, "Gregor", [2, 8, 10, 2]],
  [23, "V", "Vanadium", 50.942, 5, 4, "TM", "d", "S", "[Ar] 3d³ 4s²", 6.11, 1910, 3407, 1.63, 1801, "del Río", [2, 8, 11, 2]],
  [24, "Cr", "Chromium", 51.996, 6, 4, "TM", "d", "S", "[Ar] 3d⁵ 4s¹", 7.15, 1907, 2671, 1.66, 1797, "Vauquelin", [2, 8, 13, 1]],
  [25, "Mn", "Manganese", 54.938, 7, 4, "TM", "d", "S", "[Ar] 3d⁵ 4s²", 7.44, 1246, 2061, 1.55, 1774, "Gahn", [2, 8, 13, 2]],
  [26, "Fe", "Iron", 55.845, 8, 4, "TM", "d", "S", "[Ar] 3d⁶ 4s²", 7.87, 1538, 2861, 1.83, null, "Ancient", [2, 8, 14, 2]],
  [27, "Co", "Cobalt", 58.933, 9, 4, "TM", "d", "S", "[Ar] 3d⁷ 4s²", 8.9, 1495, 2927, 1.88, 1735, "Brandt", [2, 8, 15, 2]],
  [28, "Ni", "Nickel", 58.693, 10, 4, "TM", "d", "S", "[Ar] 3d⁸ 4s²", 8.91, 1455, 2913, 1.91, 1751, "Cronstedt", [2, 8, 16, 2]],
  [29, "Cu", "Copper", 63.546, 11, 4, "TM", "d", "S", "[Ar] 3d¹⁰ 4s¹", 8.96, 1084.62, 2560, 1.9, null, "Ancient", [2, 8, 18, 1]],
  [30, "Zn", "Zinc", 65.38, 12, 4, "TM", "d", "S", "[Ar] 3d¹⁰ 4s²", 7.13, 419.53, 907, 1.65, null, "Ancient", [2, 8, 18, 2]],
  [31, "Ga", "Gallium", 69.723, 13, 4, "PTM", "p", "S", "[Ar] 3d¹⁰ 4s² 4p¹", 5.91, 29.76, 2204, 1.81, 1875, "Lecoq de Boisbaudran", [2, 8, 18, 3]],
  [32, "Ge", "Germanium", 72.63, 14, 4, "M", "p", "S", "[Ar] 3d¹⁰ 4s² 4p²", 5.32, 938.25, 2833, 2.01, 1886, "Winkler", [2, 8, 18, 4]],
  [33, "As", "Arsenic", 74.922, 15, 4, "M", "p", "S", "[Ar] 3d¹⁰ 4s² 4p³", 5.78, 817, 614, 2.18, null, "Ancient", [2, 8, 18, 5]],
  [34, "Se", "Selenium", 78.971, 16, 4, "RNM", "p", "S", "[Ar] 3d¹⁰ 4s² 4p⁴", 4.81, 221, 685, 2.55, 1817, "Berzelius", [2, 8, 18, 6]],
  [35, "Br", "Bromine", 79.904, 17, 4, "RNM", "p", "L", "[Ar] 3d¹⁰ 4s² 4p⁵", 3.12, -7.2, 58.8, 2.96, 1826, "Balard", [2, 8, 18, 7]],
  [36, "Kr", "Krypton", 83.798, 18, 4, "NG", "p", "G", "[Ar] 3d¹⁰ 4s² 4p⁶", 0.0037, -157.36, -153.22, 3.0, 1898, "Ramsay & Travers", [2, 8, 18, 8]],
  [37, "Rb", "Rubidium", 85.468, 1, 5, "AM", "s", "S", "[Kr] 5s¹", 1.53, 39.31, 688, 0.82, 1861, "Bunsen & Kirchhoff", [2, 8, 18, 8, 1]],
  [38, "Sr", "Strontium", 87.62, 2, 5, "AEM", "s", "S", "[Kr] 5s²", 2.64, 777, 1382, 0.95, 1790, "Crawford", [2, 8, 18, 8, 2]],
  [39, "Y", "Yttrium", 88.906, 3, 5, "TM", "d", "S", "[Kr] 4d¹ 5s²", 4.47, 1526, 3345, 1.22, 1794, "Gadolin", [2, 8, 18, 9, 2]],
  [40, "Zr", "Zirconium", 91.224, 4, 5, "TM", "d", "S", "[Kr] 4d² 5s²", 6.51, 1855, 4409, 1.33, 1789, "Klaproth", [2, 8, 18, 10, 2]],
  [41, "Nb", "Niobium", 92.906, 5, 5, "TM", "d", "S", "[Kr] 4d⁴ 5s¹", 8.57, 2477, 4744, 1.6, 1801, "Hatchett", [2, 8, 18, 12, 1]],
  [42, "Mo", "Molybdenum", 95.95, 6, 5, "TM", "d", "S", "[Kr] 4d⁵ 5s¹", 10.22, 2623, 4639, 2.16, 1781, "Scheele", [2, 8, 18, 13, 1]],
  [43, "Tc", "Technetium", 98, 7, 5, "TM", "d", "S", "[Kr] 4d⁵ 5s²", 11.5, 2157, 4265, 1.9, 1937, "Perrier & Segrè", [2, 8, 18, 13, 2]],
  [44, "Ru", "Ruthenium", 101.07, 8, 5, "TM", "d", "S", "[Kr] 4d⁷ 5s¹", 12.37, 2334, 4150, 2.2, 1844, "Klaus", [2, 8, 18, 15, 1]],
  [45, "Rh", "Rhodium", 102.906, 9, 5, "TM", "d", "S", "[Kr] 4d⁸ 5s¹", 12.41, 1964, 3695, 2.28, 1803, "Wollaston", [2, 8, 18, 16, 1]],
  [46, "Pd", "Palladium", 106.42, 10, 5, "TM", "d", "S", "[Kr] 4d¹⁰", 12.02, 1554.9, 2963, 2.2, 1803, "Wollaston", [2, 8, 18, 18]],
  [47, "Ag", "Silver", 107.868, 11, 5, "TM", "d", "S", "[Kr] 4d¹⁰ 5s¹", 10.5, 961.78, 2162, 1.93, null, "Ancient", [2, 8, 18, 18, 1]],
  [48, "Cd", "Cadmium", 112.414, 12, 5, "TM", "d", "S", "[Kr] 4d¹⁰ 5s²", 8.69, 321.07, 767, 1.69, 1817, "Stromeyer", [2, 8, 18, 18, 2]],
  [49, "In", "Indium", 114.818, 13, 5, "PTM", "p", "S", "[Kr] 4d¹⁰ 5s² 5p¹", 7.31, 156.6, 2072, 1.78, 1863, "Reich & Richter", [2, 8, 18, 18, 3]],
  [50, "Sn", "Tin", 118.71, 14, 5, "PTM", "p", "S", "[Kr] 4d¹⁰ 5s² 5p²", 7.29, 231.93, 2602, 1.96, null, "Ancient", [2, 8, 18, 18, 4]],
  [51, "Sb", "Antimony", 121.76, 15, 5, "M", "p", "S", "[Kr] 4d¹⁰ 5s² 5p³", 6.69, 630.63, 1587, 2.05, null, "Ancient", [2, 8, 18, 18, 5]],
  [52, "Te", "Tellurium", 127.6, 16, 5, "M", "p", "S", "[Kr] 4d¹⁰ 5s² 5p⁴", 6.23, 449.51, 988, 2.1, 1783, "Müller von Reichenstein", [2, 8, 18, 18, 6]],
  [53, "I", "Iodine", 126.904, 17, 5, "RNM", "p", "S", "[Kr] 4d¹⁰ 5s² 5p⁵", 4.93, 113.7, 184.3, 2.66, 1811, "Courtois", [2, 8, 18, 18, 7]],
  [54, "Xe", "Xenon", 131.293, 18, 5, "NG", "p", "G", "[Kr] 4d¹⁰ 5s² 5p⁶", 0.0059, -111.75, -108.1, 2.6, 1898, "Ramsay & Travers", [2, 8, 18, 18, 8]],
  [55, "Cs", "Cesium", 132.905, 1, 6, "AM", "s", "S", "[Xe] 6s¹", 1.87, 28.44, 671, 0.79, 1860, "Bunsen & Kirchhoff", [2, 8, 18, 18, 8, 1]],
  [56, "Ba", "Barium", 137.327, 2, 6, "AEM", "s", "S", "[Xe] 6s²", 3.59, 727, 1897, 0.89, 1808, "Davy", [2, 8, 18, 18, 8, 2]],
  [57, "La", "Lanthanum", 138.905, 3, 6, "L", "f", "S", "[Xe] 5d¹ 6s²", 6.15, 920, 3464, 1.1, 1839, "Mosander", [2, 8, 18, 18, 9, 2]],
  [58, "Ce", "Cerium", 140.116, null, 6, "L", "f", "S", "[Xe] 4f¹ 5d¹ 6s²", 6.77, 799, 3443, 1.12, 1803, "Berzelius & Hisinger", [2, 8, 18, 19, 9, 2]],
  [59, "Pr", "Praseodymium", 140.908, null, 6, "L", "f", "S", "[Xe] 4f³ 6s²", 6.77, 931, 3520, 1.13, 1885, "von Welsbach", [2, 8, 18, 21, 8, 2]],
  [60, "Nd", "Neodymium", 144.242, null, 6, "L", "f", "S", "[Xe] 4f⁴ 6s²", 7.01, 1016, 3074, 1.14, 1885, "von Welsbach", [2, 8, 18, 22, 8, 2]],
  [61, "Pm", "Promethium", 145, null, 6, "L", "f", "S", "[Xe] 4f⁵ 6s²", 7.26, 1042, 3000, null, 1945, "Marinsky, Glendenin & Coryell", [2, 8, 18, 23, 8, 2]],
  [62, "Sm", "Samarium", 150.36, null, 6, "L", "f", "S", "[Xe] 4f⁶ 6s²", 7.52, 1072, 1794, 1.17, 1879, "Lecoq de Boisbaudran", [2, 8, 18, 24, 8, 2]],
  [63, "Eu", "Europium", 151.964, null, 6, "L", "f", "S", "[Xe] 4f⁷ 6s²", 5.24, 822, 1529, 1.2, 1901, "Demarçay", [2, 8, 18, 25, 8, 2]],
  [64, "Gd", "Gadolinium", 157.25, null, 6, "L", "f", "S", "[Xe] 4f⁷ 5d¹ 6s²", 7.9, 1313, 3273, 1.2, 1880, "Marignac", [2, 8, 18, 25, 9, 2]],
  [65, "Tb", "Terbium", 158.925, null, 6, "L", "f", "S", "[Xe] 4f⁹ 6s²", 8.23, 1356, 3230, null, 1843, "Mosander", [2, 8, 18, 27, 8, 2]],
  [66, "Dy", "Dysprosium", 162.5, null, 6, "L", "f", "S", "[Xe] 4f¹⁰ 6s²", 8.55, 1412, 2567, 1.22, 1886, "Lecoq de Boisbaudran", [2, 8, 18, 28, 8, 2]],
  [67, "Ho", "Holmium", 164.93, null, 6, "L", "f", "S", "[Xe] 4f¹¹ 6s²", 8.8, 1474, 2700, 1.23, 1878, "Delafontaine & Soret", [2, 8, 18, 29, 8, 2]],
  [68, "Er", "Erbium", 167.259, null, 6, "L", "f", "S", "[Xe] 4f¹² 6s²", 9.07, 1529, 2868, 1.24, 1843, "Mosander", [2, 8, 18, 30, 8, 2]],
  [69, "Tm", "Thulium", 168.934, null, 6, "L", "f", "S", "[Xe] 4f¹³ 6s²", 9.32, 1545, 1950, 1.25, 1879, "Cleve", [2, 8, 18, 31, 8, 2]],
  [70, "Yb", "Ytterbium", 173.045, null, 6, "L", "f", "S", "[Xe] 4f¹⁴ 6s²", 6.9, 824, 1196, null, 1878, "Marignac", [2, 8, 18, 32, 8, 2]],
  [71, "Lu", "Lutetium", 174.967, null, 6, "L", "d", "S", "[Xe] 4f¹⁴ 5d¹ 6s²", 9.84, 1663, 3402, 1.27, 1907, "Urbain & von Welsbach", [2, 8, 18, 32, 9, 2]],
  [72, "Hf", "Hafnium", 178.49, 4, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d² 6s²", 13.31, 2233, 4603, 1.3, 1923, "Coster & von Hevesy", [2, 8, 18, 32, 10, 2]],
  [73, "Ta", "Tantalum", 180.948, 5, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d³ 6s²", 16.65, 3017, 5458, 1.5, 1802, "Ekeberg", [2, 8, 18, 32, 11, 2]],
  [74, "W", "Tungsten", 183.84, 6, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d⁴ 6s²", 19.25, 3422, 5555, 2.36, 1783, "d'Elhuyar brothers", [2, 8, 18, 32, 12, 2]],
  [75, "Re", "Rhenium", 186.207, 7, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d⁵ 6s²", 21.02, 3186, 5596, 1.9, 1925, "Noddack, Tacke & Berg", [2, 8, 18, 32, 13, 2]],
  [76, "Os", "Osmium", 190.23, 8, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d⁶ 6s²", 22.59, 3033, 5012, 2.2, 1803, "Tennant", [2, 8, 18, 32, 14, 2]],
  [77, "Ir", "Iridium", 192.217, 9, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d⁷ 6s²", 22.56, 2446, 4428, 2.2, 1803, "Tennant", [2, 8, 18, 32, 15, 2]],
  [78, "Pt", "Platinum", 195.084, 10, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d⁹ 6s¹", 21.45, 1768.3, 3825, 2.28, 1735, "Ulloa", [2, 8, 18, 32, 17, 1]],
  [79, "Au", "Gold", 196.967, 11, 6, "TM", "d", "S", "[Xe] 4f¹⁴ 5d¹⁰ 6s¹", 19.32, 1064.18, 2856, 2.54, null, "Ancient", [2, 8, 18, 32, 18, 1]],
  [80, "Hg", "Mercury", 200.592, 12, 6, "TM", "d", "L", "[Xe] 4f¹⁴ 5d¹⁰ 6s²", 13.53, -38.83, 356.73, 2.0, null, "Ancient", [2, 8, 18, 32, 18, 2]],
  [81, "Tl", "Thallium", 204.38, 13, 6, "PTM", "p", "S", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹", 11.85, 304, 1473, 1.62, 1861, "Crookes", [2, 8, 18, 32, 18, 3]],
  [82, "Pb", "Lead", 207.2, 14, 6, "PTM", "p", "S", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²", 11.34, 327.46, 1749, 1.87, null, "Ancient", [2, 8, 18, 32, 18, 4]],
  [83, "Bi", "Bismuth", 208.98, 15, 6, "PTM", "p", "S", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³", 9.81, 271.4, 1564, 2.02, 1753, "Geoffroy", [2, 8, 18, 32, 18, 5]],
  [84, "Po", "Polonium", 209, 16, 6, "PTM", "p", "S", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴", 9.3, 254, 962, 2.0, 1898, "Curie & Curie", [2, 8, 18, 32, 18, 6]],
  [85, "At", "Astatine", 210, 17, 6, "M", "p", "S", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵", null, 302, 337, 2.2, 1940, "Corson, MacKenzie & Segrè", [2, 8, 18, 32, 18, 7]],
  [86, "Rn", "Radon", 222, 18, 6, "NG", "p", "G", "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶", 0.0097, -71, -61.7, null, 1900, "Dorn", [2, 8, 18, 32, 18, 8]],
  [87, "Fr", "Francium", 223, 1, 7, "AM", "s", "S", "[Rn] 7s¹", null, 27, 677, 0.7, 1939, "Perey", [2, 8, 18, 32, 18, 8, 1]],
  [88, "Ra", "Radium", 226, 2, 7, "AEM", "s", "S", "[Rn] 7s²", 5.5, 696, 1737, 0.9, 1898, "Curie & Curie", [2, 8, 18, 32, 18, 8, 2]],
  [89, "Ac", "Actinium", 227, 3, 7, "A", "f", "S", "[Rn] 6d¹ 7s²", 10.07, 1050, 3198, 1.1, 1899, "Debierne", [2, 8, 18, 32, 18, 9, 2]],
  [90, "Th", "Thorium", 232.038, null, 7, "A", "f", "S", "[Rn] 6d² 7s²", 11.72, 1750, 4788, 1.3, 1829, "Berzelius", [2, 8, 18, 32, 18, 10, 2]],
  [91, "Pa", "Protactinium", 231.036, null, 7, "A", "f", "S", "[Rn] 5f² 6d¹ 7s²", 15.37, 1572, 4027, 1.5, 1913, "Fajans & Göhring", [2, 8, 18, 32, 20, 9, 2]],
  [92, "U", "Uranium", 238.029, null, 7, "A", "f", "S", "[Rn] 5f³ 6d¹ 7s²", 18.95, 1135, 4131, 1.38, 1789, "Klaproth", [2, 8, 18, 32, 21, 9, 2]],
  [93, "Np", "Neptunium", 237, null, 7, "A", "f", "S", "[Rn] 5f⁴ 6d¹ 7s²", 20.45, 644, 3902, 1.36, 1940, "McMillan & Abelson", [2, 8, 18, 32, 22, 9, 2]],
  [94, "Pu", "Plutonium", 244, null, 7, "A", "f", "S", "[Rn] 5f⁶ 7s²", 19.84, 640, 3228, 1.28, 1940, "Seaborg et al.", [2, 8, 18, 32, 24, 8, 2]],
  [95, "Am", "Americium", 243, null, 7, "A", "f", "S", "[Rn] 5f⁷ 7s²", 13.69, 1176, 2011, 1.3, 1944, "Seaborg et al.", [2, 8, 18, 32, 25, 8, 2]],
  [96, "Cm", "Curium", 247, null, 7, "A", "f", "S", "[Rn] 5f⁷ 6d¹ 7s²", 13.51, 1345, 3110, 1.3, 1944, "Seaborg et al.", [2, 8, 18, 32, 25, 9, 2]],
  [97, "Bk", "Berkelium", 247, null, 7, "A", "f", "S", "[Rn] 5f⁹ 7s²", 14.79, 1050, null, 1.3, 1949, "Seaborg et al.", [2, 8, 18, 32, 27, 8, 2]],
  [98, "Cf", "Californium", 251, null, 7, "A", "f", "S", "[Rn] 5f¹⁰ 7s²", 15.1, 900, null, 1.3, 1950, "Seaborg et al.", [2, 8, 18, 32, 28, 8, 2]],
  [99, "Es", "Einsteinium", 252, null, 7, "A", "f", "S", "[Rn] 5f¹¹ 7s²", 8.84, 860, null, 1.3, 1952, "Ghiorso et al.", [2, 8, 18, 32, 29, 8, 2]],
  [100, "Fm", "Fermium", 257, null, 7, "A", "f", "S", "[Rn] 5f¹² 7s²", null, 1527, null, 1.3, 1952, "Ghiorso et al.", [2, 8, 18, 32, 30, 8, 2]],
  [101, "Md", "Mendelevium", 258, null, 7, "A", "f", "S", "[Rn] 5f¹³ 7s²", null, 827, null, 1.3, 1955, "Ghiorso et al.", [2, 8, 18, 32, 31, 8, 2]],
  [102, "No", "Nobelium", 259, null, 7, "A", "f", "S", "[Rn] 5f¹⁴ 7s²", null, 827, null, 1.3, 1958, "Ghiorso et al.", [2, 8, 18, 32, 32, 8, 2]],
  [103, "Lr", "Lawrencium", 266, null, 7, "A", "d", "S", "[Rn] 5f¹⁴ 7s² 7p¹", null, 1627, null, 1.3, 1961, "Ghiorso et al.", [2, 8, 18, 32, 32, 8, 3]],
  [104, "Rf", "Rutherfordium", 267, 4, 7, "TM", "d", "U", "[Rn] 5f¹⁴ 6d² 7s²", null, null, null, null, 1969, "Ghiorso et al.", [2, 8, 18, 32, 32, 10, 2]],
  [105, "Db", "Dubnium", 268, 5, 7, "TM", "d", "U", "[Rn] 5f¹⁴ 6d³ 7s²", null, null, null, null, 1970, "Ghiorso et al.", [2, 8, 18, 32, 32, 11, 2]],
  [106, "Sg", "Seaborgium", 269, 6, 7, "TM", "d", "U", "[Rn] 5f¹⁴ 6d⁴ 7s²", null, null, null, null, 1974, "Ghiorso et al.", [2, 8, 18, 32, 32, 12, 2]],
  [107, "Bh", "Bohrium", 270, 7, 7, "TM", "d", "U", "[Rn] 5f¹⁴ 6d⁵ 7s²", null, null, null, null, 1981, "Armbruster & Münzenberg", [2, 8, 18, 32, 32, 13, 2]],
  [108, "Hs", "Hassium", 277, 8, 7, "TM", "d", "U", "[Rn] 5f¹⁴ 6d⁶ 7s²", null, null, null, null, 1984, "Armbruster & Münzenberg", [2, 8, 18, 32, 32, 14, 2]],
  [109, "Mt", "Meitnerium", 278, 9, 7, "U", "d", "U", "[Rn] 5f¹⁴ 6d⁷ 7s²", null, null, null, null, 1982, "Armbruster & Münzenberg", [2, 8, 18, 32, 32, 15, 2]],
  [110, "Ds", "Darmstadtium", 281, 10, 7, "U", "d", "U", "[Rn] 5f¹⁴ 6d⁸ 7s²", null, null, null, null, 1994, "Hofmann et al.", [2, 8, 18, 32, 32, 16, 2]],
  [111, "Rg", "Roentgenium", 282, 11, 7, "U", "d", "U", "[Rn] 5f¹⁴ 6d⁹ 7s²", null, null, null, null, 1994, "Hofmann et al.", [2, 8, 18, 32, 32, 17, 2]],
  [112, "Cn", "Copernicium", 285, 12, 7, "TM", "d", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s²", null, null, null, null, 1996, "Hofmann et al.", [2, 8, 18, 32, 32, 18, 2]],
  [113, "Nh", "Nihonium", 286, 13, 7, "U", "p", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹", null, null, null, null, 2003, "Morita et al.", [2, 8, 18, 32, 32, 18, 3]],
  [114, "Fl", "Flerovium", 289, 14, 7, "U", "p", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²", null, null, null, null, 1999, "Oganessian et al.", [2, 8, 18, 32, 32, 18, 4]],
  [115, "Mc", "Moscovium", 290, 15, 7, "U", "p", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³", null, null, null, null, 2003, "Oganessian et al.", [2, 8, 18, 32, 32, 18, 5]],
  [116, "Lv", "Livermorium", 293, 16, 7, "U", "p", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴", null, null, null, null, 2000, "Oganessian et al.", [2, 8, 18, 32, 32, 18, 6]],
  [117, "Ts", "Tennessine", 294, 17, 7, "U", "p", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵", null, null, null, null, 2010, "Oganessian et al.", [2, 8, 18, 32, 32, 18, 7]],
  [118, "Og", "Oganesson", 294, 18, 7, "U", "p", "U", "[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶", null, null, null, null, 2006, "Oganessian et al.", [2, 8, 18, 32, 32, 18, 8]],
];

// Parse raw data into objects
const ELEMENTS = RAW.map((r) => ({
  number: r[0],
  symbol: r[1],
  name: r[2],
  mass: r[3],
  group: r[4],
  period: r[5],
  category: CAT[r[6]],
  categoryKey: r[6],
  block: r[7],
  phase: PHASE[r[8]],
  electronConfig: r[9],
  density: r[10],
  meltingPoint: r[11],
  boilingPoint: r[12],
  electronegativity: r[13],
  yearDiscovered: r[14],
  discoverer: r[15],
  shells: r[16],
  protons: r[0],
  electrons: r[0],
  neutrons: Math.round(r[3]) - r[0],
}));

// Grid positions for standard periodic table layout
const getGridPos = (el) => {
  const { number, group, period } = el;
  // Lanthanides (57-71) go in row 9
  if (number >= 58 && number <= 71) return { row: 9, col: number - 58 + 4 };
  // Actinides (89-103) go in row 10
  if (number >= 90 && number <= 103) return { row: 10, col: number - 90 + 4 };
  // La placeholder
  if (number === 57) return { row: 6, col: 3 };
  // Ac placeholder
  if (number === 89) return { row: 7, col: 3 };
  return { row: period, col: group };
};

// Category colors (subtle, muted)
const CAT_COLORS = {
  AM: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.25)", accent: "#ef4444", dot: "#ef4444" },
  AEM: { bg: "rgba(249,115,22,0.08)", border: "rgba(249,115,22,0.25)", accent: "#f97316", dot: "#f97316" },
  TM: { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.25)", accent: "#3b82f6", dot: "#3b82f6" },
  PTM: { bg: "rgba(34,197,94,0.08)", border: "rgba(34,197,94,0.25)", accent: "#22c55e", dot: "#22c55e" },
  M: { bg: "rgba(168,85,247,0.08)", border: "rgba(168,85,247,0.25)", accent: "#a855f7", dot: "#a855f7" },
  RNM: { bg: "rgba(236,72,153,0.08)", border: "rgba(236,72,153,0.25)", accent: "#ec4899", dot: "#ec4899" },
  NG: { bg: "rgba(6,182,212,0.08)", border: "rgba(6,182,212,0.25)", accent: "#06b6d4", dot: "#06b6d4" },
  L: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.25)", accent: "#f59e0b", dot: "#f59e0b" },
  A: { bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.25)", accent: "#8b5cf6", dot: "#8b5cf6" },
  U: { bg: "rgba(107,114,128,0.08)", border: "rgba(107,114,128,0.25)", accent: "#6b7280", dot: "#6b7280" },
};

// Fun facts & uses for enriched elements (first 36 + notable ones)
const ENRICHED = {
  H: {
    uses: ["Rocket fuel", "Fuel cells", "Ammonia production", "Oil refining"],
    funFacts: ["Most abundant element in the universe", "Makes up ~75% of all normal matter by mass", "The sun converts 600M tons of hydrogen per second"],
    safety: "Highly flammable gas. Handle with care in enclosed spaces.",
  },
  He: {
    uses: ["Party balloons", "MRI cooling", "Deep-sea diving gas", "Leak detection"],
    funFacts: ["Second most abundant element in the universe", "Was discovered on the Sun before Earth", "Cannot be solidified at normal pressure"],
    safety: "Non-toxic. Can cause asphyxiation in enclosed spaces by displacing oxygen.",
  },
  Li: {
    uses: ["Rechargeable batteries", "Mood-stabilizing medication", "Ceramics", "Aerospace alloys"],
    funFacts: ["Lightest metal element", "Was one of three elements produced in the Big Bang", "Lithium batteries power most modern electronics"],
    safety: "Reacts vigorously with water. Store in mineral oil.",
  },
  C: {
    uses: ["Steel production", "Diamonds", "Carbon fiber", "Graphite pencils"],
    funFacts: ["Basis of all known life", "Can form more compounds than any other element", "Diamond and graphite are both pure carbon"],
    safety: "Generally safe. Carbon monoxide is extremely toxic.",
  },
  N: {
    uses: ["Fertilizers", "Explosives", "Food preservation", "Cryogenics"],
    funFacts: ["Makes up 78% of Earth's atmosphere", "Liquid nitrogen boils at −196°C", "Essential building block of DNA and proteins"],
    safety: "Can cause asphyxiation by displacing oxygen in confined spaces.",
  },
  O: {
    uses: ["Medical oxygen", "Steel manufacturing", "Water treatment", "Rocket propellant"],
    funFacts: ["Most abundant element in Earth's crust", "Liquid oxygen is pale blue", "Responsible for rust and combustion"],
    safety: "Supports combustion. High concentrations can be toxic.",
  },
  Fe: {
    uses: ["Construction steel", "Automobiles", "Bridges", "Surgical instruments"],
    funFacts: ["Earth's core is mostly iron", "Most used metal by weight", "Blood is red because of iron in hemoglobin"],
    safety: "Iron dust is flammable. Iron oxide (rust) is generally harmless.",
  },
  Au: {
    uses: ["Jewelry", "Electronics", "Dentistry", "Aerospace engineering"],
    funFacts: ["All the gold ever mined would fit in ~3.5 Olympic pools", "It's so malleable, 1 oz can be stretched to 50 miles of wire", "Gold is edible and used in luxury foods"],
    safety: "Non-toxic. Pure gold does not corrode or tarnish.",
  },
  U: {
    uses: ["Nuclear power", "Nuclear weapons", "Armor-piercing ammunition", "Radiation shielding"],
    funFacts: ["1 kg of uranium contains as much energy as ~3,000 tons of coal", "Named after the planet Uranus", "Naturally occurs in most rocks and seawater"],
    safety: "Radioactive. Toxic heavy metal. Requires specialized handling.",
  },
  Cu: {
    uses: ["Electrical wiring", "Plumbing", "Electronics", "Coins"],
    funFacts: ["First metal to be smelted from ore (~5000 BCE)", "Statue of Liberty contains 80 tons of copper", "Essential trace element for all known organisms"],
    safety: "Generally safe. Excess ingestion can cause toxicity.",
  },
  Ag: {
    uses: ["Jewelry", "Photography", "Electronics", "Antibacterial coatings"],
    funFacts: ["Best conductor of electricity of all elements", "Used as currency for thousands of years", "Has natural antibacterial properties"],
    safety: "Low toxicity. Silver compounds can cause argyria (skin discoloration).",
  },
  Na: {
    uses: ["Table salt", "Street lighting", "Soap making", "De-icing roads"],
    funFacts: ["Explodes on contact with water", "Sodium vapor lamps create the orange glow of streetlights", "Essential for nerve and muscle function"],
    safety: "Reacts violently with water. Can cause severe burns.",
  },
  Si: {
    uses: ["Computer chips", "Solar cells", "Glass", "Silicone products"],
    funFacts: ["Second most abundant element in Earth's crust", "Silicon Valley is named after it", "Sand is primarily silicon dioxide"],
    safety: "Low toxicity. Silica dust inhalation can cause silicosis.",
  },
  Hg: {
    uses: ["Thermometers (historical)", "Fluorescent lighting", "Dental amalgams", "Barometers"],
    funFacts: ["Only metal that is liquid at room temperature", "Known as 'quicksilver' since ancient times", "Named after the planet Mercury"],
    safety: "Highly toxic. Mercury vapor is extremely dangerous. Handle with extreme caution.",
  },
};

// ─── CATEGORY LEGEND ────────────────────────────────────────────────────────
const CATEGORIES = [
  { key: "AM", label: "Alkali Metal" },
  { key: "AEM", label: "Alkaline Earth" },
  { key: "TM", label: "Transition Metal" },
  { key: "PTM", label: "Post-Transition" },
  { key: "M", label: "Metalloid" },
  { key: "RNM", label: "Nonmetal" },
  { key: "NG", label: "Noble Gas" },
  { key: "L", label: "Lanthanide" },
  { key: "A", label: "Actinide" },
  { key: "U", label: "Unknown" },
];

// ─── 3D ATOM VIEWER ─────────────────────────────────────────────────────────
const AtomViewer = memo(({ element, simplified }) => {
  const mountRef = useRef(null);
  const frameRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const w = container.clientWidth;
    const h = container.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);
    const point1 = new THREE.PointLight(0x6ea8fe, 1.2, 20);
    point1.position.set(3, 3, 5);
    scene.add(point1);
    const point2 = new THREE.PointLight(0xfe6ea8, 0.6, 20);
    point2.position.set(-3, -2, 3);
    scene.add(point2);

    // Nucleus
    const nucleusGeo = new THREE.SphereGeometry(0.45, 32, 32);
    const nucleusMat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(CAT_COLORS[element.categoryKey]?.accent || "#6b7280"),
      emissive: new THREE.Color(CAT_COLORS[element.categoryKey]?.accent || "#6b7280"),
      emissiveIntensity: 0.3,
      shininess: 80,
    });
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    scene.add(nucleus);

    // Small proton/neutron bumps on nucleus
    const bumpCount = simplified ? Math.min(element.protons, 8) : Math.min(element.protons, 16);
    const bumpGeo = new THREE.SphereGeometry(0.12, 12, 12);
    for (let i = 0; i < bumpCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / bumpCount);
      const theta = Math.sqrt(bumpCount * Math.PI) * phi;
      const mat = new THREE.MeshPhongMaterial({
        color: i % 2 === 0 ? 0xee5555 : 0x5588ee,
        shininess: 60,
      });
      const bump = new THREE.Mesh(bumpGeo, mat);
      bump.position.setFromSpherical(new THREE.Spherical(0.38, phi, theta));
      nucleus.add(bump);
    }

    // Electron shells
    const shells = element.shells || [];
    const maxShells = simplified ? Math.min(shells.length, 4) : shells.length;
    const electronGroups = [];

    for (let s = 0; s < maxShells; s++) {
      const radius = 1.0 + s * 0.7;
      const electronCount = simplified ? Math.min(shells[s], 8) : Math.min(shells[s], 16);

      // Orbit ring
      const ringGeo = new THREE.RingGeometry(radius - 0.01, radius + 0.01, 80);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2 + (s * 0.2 - 0.3);
      ring.rotation.y = s * 0.5;
      scene.add(ring);

      // Electrons
      const elGeo = new THREE.SphereGeometry(0.07, 12, 12);
      const elMat = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        emissive: 0x88bbff,
        emissiveIntensity: 0.6,
      });

      const group = new THREE.Group();
      group.rotation.x = ring.rotation.x;
      group.rotation.y = ring.rotation.y;

      for (let e = 0; e < electronCount; e++) {
        const angle = (e / electronCount) * Math.PI * 2;
        const el = new THREE.Mesh(elGeo, elMat);
        el.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        group.add(el);
      }
      scene.add(group);
      electronGroups.push({ group, radius, speed: 0.3 / (s + 1), ringRotX: ring.rotation.x, ringRotY: ring.rotation.y });
    }

    // Mouse interaction for orbit
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    let rotX = 0,
      rotY = 0;

    const onDown = (e) => {
      isDragging = true;
      const p = e.touches ? e.touches[0] : e;
      prevMouse = { x: p.clientX, y: p.clientY };
    };
    const onMove = (e) => {
      if (!isDragging) return;
      const p = e.touches ? e.touches[0] : e;
      rotY += (p.clientX - prevMouse.x) * 0.005;
      rotX += (p.clientY - prevMouse.y) * 0.005;
      prevMouse = { x: p.clientX, y: p.clientY };
    };
    const onUp = () => {
      isDragging = false;
    };
    const onWheel = (e) => {
      camera.position.z = Math.max(3, Math.min(12, camera.position.z + e.deltaY * 0.005));
    };

    container.addEventListener("mousedown", onDown);
    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseup", onUp);
    container.addEventListener("touchstart", onDown, { passive: true });
    container.addEventListener("touchmove", onMove, { passive: true });
    container.addEventListener("touchend", onUp);
    container.addEventListener("wheel", onWheel, { passive: true });

    // Reduced motion check
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Animate
    let t = 0;
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      t += 0.016;

      if (!prefersReduced) {
        // Nucleus pulse
        const s = 1 + Math.sin(t * 1.5) * 0.03;
        nucleus.scale.set(s, s, s);

        // Rotate electrons
        electronGroups.forEach((eg) => {
          eg.group.rotation.y = eg.ringRotY + t * eg.speed;
        });
      }

      // Apply orbit rotation from mouse
      scene.rotation.x = rotX;
      scene.rotation.y = rotY;

      renderer.render(scene, camera);
    };
    animate();

    sceneRef.current = { renderer, scene, camera };

    // Resize observer
    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(frameRef.current);
      ro.disconnect();
      container.removeEventListener("mousedown", onDown);
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseup", onUp);
      container.removeEventListener("touchstart", onDown);
      container.removeEventListener("touchmove", onMove);
      container.removeEventListener("touchend", onUp);
      container.removeEventListener("wheel", onWheel);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [element.number, simplified]);

  return <div ref={mountRef} style={{ width: "100%", height: "100%", cursor: "grab" }} />;
});

// ─── ELEMENT TILE ───────────────────────────────────────────────────────────
const ElementTile = memo(({ el, onClick, isCompared, onCompare, small }) => {
  const colors = CAT_COLORS[el.categoryKey] || CAT_COLORS.U;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${el.name}, element ${el.number}`}
      onClick={() => onClick(el)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onClick(el);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        background: hovered ? colors.bg.replace("0.08", "0.16") : colors.bg,
        border: `1px solid ${hovered ? colors.accent : colors.border}`,
        borderRadius: 8,
        padding: small ? "3px 2px" : "6px 5px",
        cursor: "pointer",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: hovered ? "translateY(-2px) scale(1.04)" : "none",
        boxShadow: hovered ? `0 4px 20px ${colors.accent}30, 0 0 0 1px ${colors.accent}40` : "0 1px 3px rgba(0,0,0,0.06)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: small ? 48 : 64,
        overflow: "hidden",
        outline: isCompared ? `2px solid ${colors.accent}` : "none",
        outlineOffset: 1,
      }}
    >
      <div style={{ position: "absolute", top: 2, left: 4, fontSize: small ? 8 : 9, opacity: 0.5, fontWeight: 500 }}>{el.number}</div>
      <div style={{ fontSize: small ? 14 : 18, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>{el.symbol}</div>
      {!small && <div style={{ fontSize: 8, opacity: 0.6, marginTop: 2, textAlign: "center", lineHeight: 1.1 }}>{el.name}</div>}
      {!small && <div style={{ fontSize: 7, opacity: 0.4, marginTop: 1 }}>{el.mass.toFixed(el.mass >= 100 ? 1 : 3)}</div>}
      <div style={{ position: "absolute", bottom: 2, right: 3, width: 4, height: 4, borderRadius: "50%", background: colors.dot, opacity: 0.5 }} />
      {isCompared && (
        <div style={{ position: "absolute", top: 2, right: 3, width: 8, height: 8, borderRadius: "50%", background: colors.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 6, color: "#fff", fontWeight: 700 }}>✓</span>
        </div>
      )}
    </div>
  );
});

// ─── ELEMENT DETAIL PANEL ───────────────────────────────────────────────────
const DetailPanel = ({ element, onClose, compared, onToggleCompare }) => {
  const [tab, setTab] = useState("overview");
  const [simplified3D, setSimplified3D] = useState(element.number > 36);
  const colors = CAT_COLORS[element.categoryKey] || CAT_COLORS.U;
  const enriched = ENRICHED[element.symbol];

  const tabs = ["overview", "structure", "3D Model", "history"];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "stretch",
        justifyContent: "flex-end",
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(8px)",
          animation: "fadeIn 0.2s ease",
        }}
      />
      {/* Panel */}
      <div
        style={{
          position: "relative",
          width: "min(520px, 100vw)",
          background: "var(--panel-bg)",
          borderLeft: "1px solid var(--border)",
          overflowY: "auto",
          animation: "slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--panel-bg)", zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  background: colors.bg,
                  border: `1.5px solid ${colors.accent}40`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  fontWeight: 800,
                  color: colors.accent,
                }}
              >
                {element.symbol}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em" }}>{element.name}</h2>
                <p style={{ margin: "2px 0 0", fontSize: 13, opacity: 0.5 }}>
                  Element {element.number} · {element.category} · {element.block}-block
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => onToggleCompare(element)}
                title={compared ? "Remove from comparison" : "Add to comparison"}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: compared ? colors.accent : "transparent",
                  color: compared ? "#fff" : "var(--text)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                }}
              >
                ⇔
              </button>
              <button
                onClick={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: "transparent",
                  color: "var(--text)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                }}
              >
                ✕
              </button>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 2, marginTop: 16 }}>
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: "capitalize",
                  border: "none",
                  borderRadius: 6,
                  background: tab === t ? "var(--tab-active)" : "transparent",
                  color: tab === t ? "var(--text)" : "var(--text-muted)",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: 24, flex: 1 }}>
          {tab === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Quick stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  ["Mass", element.mass ? `${element.mass} u` : "—"],
                  ["Phase", element.phase],
                  ["Block", element.block.toUpperCase()],
                  ["Group", element.group || "—"],
                  ["Period", element.period],
                  ["Density", element.density ? `${element.density} g/cm³` : "—"],
                  ["Melting", element.meltingPoint != null ? `${element.meltingPoint}°C` : "—"],
                  ["Boiling", element.boilingPoint != null ? `${element.boilingPoint}°C` : "—"],
                  ["Electroneg.", element.electronegativity || "—"],
                ].map(([label, val]) => (
                  <div key={label} style={{ padding: "10px 12px", background: "var(--card-bg)", borderRadius: 8, border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 10, opacity: 0.45, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3 }}>{val}</div>
                  </div>
                ))}
              </div>

              {/* Uses */}
              {enriched?.uses && (
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Key Uses</h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {enriched.uses.map((u) => (
                      <span
                        key={u}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 500,
                          background: colors.bg,
                          border: `1px solid ${colors.border}`,
                          color: colors.accent,
                        }}
                      >
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Fun facts */}
              {enriched?.funFacts && (
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px" }}>Fun Facts</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {enriched.funFacts.map((f, i) => (
                      <div key={i} style={{ padding: "10px 14px", background: "var(--card-bg)", borderRadius: 8, border: "1px solid var(--border)", fontSize: 13, lineHeight: 1.5 }}>
                        <span style={{ marginRight: 6, opacity: 0.4 }}>💡</span>
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Safety */}
              {enriched?.safety && (
                <div style={{ padding: "12px 14px", background: "rgba(239,68,68,0.06)", borderRadius: 8, border: "1px solid rgba(239,68,68,0.15)", fontSize: 13, lineHeight: 1.5 }}>
                  <span style={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", opacity: 0.7 }}>⚠ Safety</span>
                  <p style={{ margin: "6px 0 0" }}>{enriched.safety}</p>
                </div>
              )}

              {/* Wikipedia link */}
              <div style={{ fontSize: 12, opacity: 0.5 }}>
                <a href={`https://en.wikipedia.org/wiki/${element.name}`} target="_blank" rel="noopener noreferrer" style={{ color: colors.accent, textDecoration: "none" }}>
                  Read more on Wikipedia →
                </a>
              </div>
            </div>
          )}

          {tab === "structure" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Particles */}
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>Subatomic Particles</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                  {[
                    ["Protons", element.protons, "#ef4444"],
                    ["Neutrons", element.neutrons, "#3b82f6"],
                    ["Electrons", element.electrons, "#22c55e"],
                  ].map(([label, val, col]) => (
                    <div
                      key={label}
                      style={{
                        padding: "16px 12px",
                        background: "var(--card-bg)",
                        borderRadius: 10,
                        border: "1px solid var(--border)",
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 28, fontWeight: 800, color: col }}>{val}</div>
                      <div style={{ fontSize: 11, opacity: 0.5, fontWeight: 600, marginTop: 4 }}>{label}</div>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: 11, opacity: 0.4, marginTop: 6, fontStyle: "italic" }}>
                  Neutrons calculated from most common isotope mass number ({Math.round(element.mass)}) − atomic number ({element.protons}).
                </p>
              </div>

              {/* Electron config */}
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>Electron Configuration</h3>
                <div style={{ padding: "14px 16px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border)", fontFamily: "monospace", fontSize: 15, fontWeight: 600, letterSpacing: "0.03em" }}>{element.electronConfig}</div>
              </div>

              {/* Shells visualization */}
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>Electron Shells</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {element.shells?.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <div
                        style={{
                          width: 40 + i * 8,
                          height: 40 + i * 8,
                          borderRadius: "50%",
                          border: `2px solid ${colors.accent}40`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 14,
                          fontWeight: 700,
                          color: colors.accent,
                        }}
                      >
                        {s}
                      </div>
                      <div style={{ fontSize: 9, opacity: 0.4 }}>n={i + 1}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "3D Model" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  width: "100%",
                  height: 320,
                  borderRadius: 12,
                  background: "radial-gradient(ellipse at center, rgba(30,30,60,0.3) 0%, rgba(0,0,0,0.6) 100%)",
                  border: "1px solid var(--border)",
                  overflow: "hidden",
                }}
              >
                <AtomViewer element={element} simplified={simplified3D} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ fontSize: 11, opacity: 0.4, margin: 0 }}>Drag to rotate · Scroll to zoom</p>
                <button
                  onClick={() => setSimplified3D(!simplified3D)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 600,
                    border: "1px solid var(--border)",
                    background: "var(--card-bg)",
                    color: "var(--text)",
                    cursor: "pointer",
                  }}
                >
                  {simplified3D ? "Stylized View" : "Simplified View"}
                </button>
              </div>
              <p style={{ fontSize: 11, opacity: 0.35, fontStyle: "italic", margin: 0 }}>Note: This is a stylized Bohr model visualization for educational purposes. Real electron behavior is described by quantum mechanical orbitals.</p>
            </div>
          )}

          {tab === "history" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>Discovery</h3>
                <div style={{ padding: "14px 16px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{element.discoverer || "Unknown"}</div>
                  <div style={{ fontSize: 13, opacity: 0.5, marginTop: 4 }}>{element.yearDiscovered ? `Discovered in ${element.yearDiscovered}` : "Known since antiquity"}</div>
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>About</h3>
                <div style={{ padding: "14px 16px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border)", fontSize: 13, lineHeight: 1.6 }}>
                  {element.name} is a {element.category.toLowerCase()} in the {element.block}-block of the periodic table. It has an atomic mass of {element.mass} u and {element.shells?.length || "unknown number of"} electron shell
                  {element.shells?.length !== 1 ? "s" : ""}.{element.phase !== "Unknown" ? ` At standard conditions, it is a ${element.phase.toLowerCase()}.` : ""}
                  {element.electronegativity ? ` Its electronegativity is ${element.electronegativity} on the Pauling scale.` : ""}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};

// ─── COMPARE PANEL ──────────────────────────────────────────────────────────
const ComparePanel = ({ elements, onRemove, onClose }) => {
  if (elements.length === 0) return null;

  const fields = [
    ["Atomic Mass", (el) => (el.mass ? `${el.mass} u` : "—")],
    ["Category", (el) => el.category],
    ["Phase", (el) => el.phase],
    ["Block", (el) => el.block.toUpperCase()],
    ["Density", (el) => (el.density ? `${el.density} g/cm³` : "—")],
    ["Melting Point", (el) => (el.meltingPoint != null ? `${el.meltingPoint}°C` : "—")],
    ["Boiling Point", (el) => (el.boilingPoint != null ? `${el.boilingPoint}°C` : "—")],
    ["Electronegativity", (el) => el.electronegativity || "—"],
    ["Protons", (el) => el.protons],
    ["Neutrons", (el) => el.neutrons],
    ["Electron Config", (el) => el.electronConfig],
  ];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 90,
        background: "var(--panel-bg)",
        borderTop: "1px solid var(--border)",
        backdropFilter: "blur(20px)",
        animation: "slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        maxHeight: "50vh",
        overflowY: "auto",
      }}
    >
      <div style={{ padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.7 }}>
          Comparing {elements.length} element{elements.length > 1 ? "s" : ""}
        </span>
        <button
          onClick={onClose}
          style={{
            padding: "4px 10px",
            borderRadius: 6,
            border: "1px solid var(--border)",
            background: "transparent",
            color: "var(--text)",
            cursor: "pointer",
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          Clear All
        </button>
      </div>
      <div style={{ padding: "12px 20px", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "6px 8px", fontSize: 11, opacity: 0.5, fontWeight: 600 }}>Property</th>
              {elements.map((el) => (
                <th key={el.symbol} style={{ textAlign: "center", padding: "6px 8px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{el.symbol}</span>
                    <button
                      onClick={() => onRemove(el)}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        border: "1px solid var(--border)",
                        background: "transparent",
                        cursor: "pointer",
                        fontSize: 9,
                        color: "var(--text-muted)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(([label, fn]) => (
              <tr key={label}>
                <td style={{ padding: "6px 8px", fontWeight: 600, opacity: 0.6, whiteSpace: "nowrap" }}>{label}</td>
                {elements.map((el) => (
                  <td key={el.symbol} style={{ padding: "6px 8px", textAlign: "center", fontFamily: label === "Electron Config" ? "monospace" : "inherit", fontSize: label === "Electron Config" ? 11 : 12 }}>
                    {fn(el)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style>{`@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>
    </div>
  );
};

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function PeriodicTableApp() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return true;
  });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [selectedElement, setSelectedElement] = useState(null);
  const [comparedElements, setComparedElements] = useState([]);
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [showDotGrid, setShowDotGrid] = useState(true);
  const searchRef = useRef(null);

  // Keyboard shortcut: / for search
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        if (selectedElement) setSelectedElement(null);
        else if (search) setSearch("");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedElement, search]);

  const filtered = useMemo(() => {
    let result = ELEMENTS;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((el) => el.name.toLowerCase().includes(q) || el.symbol.toLowerCase().includes(q) || String(el.number).includes(q));
    }
    if (categoryFilter) {
      result = result.filter((el) => el.categoryKey === categoryFilter);
    }
    return result;
  }, [search, categoryFilter]);

  const filteredSet = useMemo(() => new Set(filtered.map((el) => el.number)), [filtered]);

  const toggleCompare = useCallback((el) => {
    setComparedElements((prev) => {
      if (prev.find((e) => e.number === el.number)) {
        return prev.filter((e) => e.number !== el.number);
      }
      if (prev.length >= 3) return prev;
      return [...prev, el];
    });
  }, []);

  const randomElement = useCallback(() => {
    const el = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];
    setSelectedElement(el);
  }, []);

  const themeVars = darkMode
    ? {
        "--bg": "#0a0a0c",
        "--panel-bg": "#141418",
        "--card-bg": "#1a1a20",
        "--border": "rgba(255,255,255,0.08)",
        "--text": "#f0f0f3",
        "--text-muted": "rgba(240,240,243,0.45)",
        "--tab-active": "rgba(255,255,255,0.08)",
        "--search-bg": "rgba(255,255,255,0.05)",
        "--dot-color": "rgba(255,255,255,0.04)",
      }
    : {
        "--bg": "#f8f8fa",
        "--panel-bg": "#ffffff",
        "--card-bg": "#f2f2f5",
        "--border": "rgba(0,0,0,0.08)",
        "--text": "#111114",
        "--text-muted": "rgba(17,17,20,0.45)",
        "--tab-active": "rgba(0,0,0,0.06)",
        "--search-bg": "rgba(0,0,0,0.04)",
        "--dot-color": "rgba(0,0,0,0.05)",
      };

  // Build grid cells
  const gridCells = useMemo(() => {
    const cells = [];
    for (const el of ELEMENTS) {
      const pos = getGridPos(el);
      cells.push({ ...el, gridRow: pos.row, gridCol: pos.col });
    }
    return cells;
  }, []);

  return (
    <div
      style={{
        ...themeVars,
        background: "var(--bg)",
        color: "var(--text)",
        minHeight: "100vh",
        fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, sans-serif",
        position: "relative",
      }}
    >
      {/* Dot grid background */}
      {showDotGrid && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            backgroundImage: `radial-gradient(circle, var(--dot-color) 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
          }}
        />
      )}

      {/* Top nav */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "var(--panel-bg)",
          borderBottom: "1px solid var(--border)",
          backdropFilter: "blur(20px)",
          padding: "0 20px",
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 52,
            gap: 16,
          }}
        >
          {/* Left: Title */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 900,
                color: "#fff",
              }}
            >
              Pt
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.03em" }}>Periodic Table</span>
          </div>

          {/* Center: Search */}
          <div
            style={{
              flex: "1 1 340px",
              maxWidth: 400,
              position: "relative",
            }}
          >
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search elements... (press /)"
              style={{
                width: "100%",
                padding: "7px 14px 7px 34px",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--search-bg)",
                color: "var(--text)",
                fontSize: 13,
                outline: "none",
                transition: "border-color 0.15s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            />
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, opacity: 0.35 }}>⌕</span>
          </div>

          {/* Right: Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <button
              onClick={randomElement}
              title="Random element"
              style={{
                padding: "6px 10px",
                borderRadius: 7,
                border: "1px solid var(--border)",
                background: "transparent",
                color: "var(--text)",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                transition: "background 0.15s",
              }}
            >
              🎲
            </button>
            <button
              onClick={() => setViewMode((v) => (v === "grid" ? "list" : "grid"))}
              title="Toggle view"
              style={{
                padding: "6px 10px",
                borderRadius: 7,
                border: "1px solid var(--border)",
                background: "transparent",
                color: "var(--text)",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {viewMode === "grid" ? "☰" : "⊞"}
            </button>
            <button
              onClick={() => setShowDotGrid((v) => !v)}
              title="Toggle dot grid"
              style={{
                padding: "6px 10px",
                borderRadius: 7,
                border: "1px solid var(--border)",
                background: "transparent",
                color: "var(--text)",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                opacity: showDotGrid ? 1 : 0.4,
              }}
            >
              ⋮⋮
            </button>
            <button
              onClick={() => setDarkMode((d) => !d)}
              title="Toggle theme"
              style={{
                padding: "6px 10px",
                borderRadius: 7,
                border: "1px solid var(--border)",
                background: "transparent",
                color: "var(--text)",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              {darkMode ? "☀" : "☾"}
            </button>
          </div>
        </div>
      </nav>

      {/* Category filter chips */}
      <div
        style={{
          maxWidth: 1400,
          margin: "12px auto 0",
          padding: "0 20px",
          display: "flex",
          gap: 5,
          flexWrap: "wrap",
          position: "relative",
          zIndex: 1,
        }}
      >
        <button
          onClick={() => setCategoryFilter(null)}
          style={{
            padding: "4px 10px",
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 600,
            border: `1px solid ${!categoryFilter ? "#3b82f6" : "var(--border)"}`,
            background: !categoryFilter ? "rgba(59,130,246,0.12)" : "transparent",
            color: !categoryFilter ? "#3b82f6" : "var(--text-muted)",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setCategoryFilter(categoryFilter === cat.key ? null : cat.key)}
            style={{
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 600,
              border: `1px solid ${categoryFilter === cat.key ? CAT_COLORS[cat.key].accent : "var(--border)"}`,
              background: categoryFilter === cat.key ? CAT_COLORS[cat.key].bg : "transparent",
              color: categoryFilter === cat.key ? CAT_COLORS[cat.key].accent : "var(--text-muted)",
              cursor: "pointer",
              transition: "all 0.15s",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: CAT_COLORS[cat.key].dot, opacity: 0.7 }} />
            {cat.label}
          </button>
        ))}
      </div>

      {/* Main content */}
      <main style={{ maxWidth: 1400, margin: "16px auto 0", padding: "0 20px 100px", position: "relative", zIndex: 1 }}>
        {viewMode === "grid" ? (
          /* GRID VIEW */
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(18, minmax(0, 1fr))",
              gridTemplateRows: "repeat(10, auto)",
              gap: 3,
              overflowX: "auto",
            }}
          >
            {gridCells.map((el) => (
              <div
                key={el.number}
                style={{
                  gridRow: el.gridRow,
                  gridColumn: el.gridCol,
                  opacity: filteredSet.has(el.number) ? 1 : 0.15,
                  transition: "opacity 0.25s",
                }}
              >
                <ElementTile el={el} onClick={setSelectedElement} isCompared={comparedElements.some((c) => c.number === el.number)} onCompare={toggleCompare} small={false} />
              </div>
            ))}
            {/* Lanthanide / Actinide labels */}
            <div style={{ gridRow: 9, gridColumn: "1 / 4", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8, fontSize: 10, opacity: 0.35, fontWeight: 600 }}>Lanthanides</div>
            <div style={{ gridRow: 10, gridColumn: "1 / 4", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8, fontSize: 10, opacity: 0.35, fontWeight: 600 }}>Actinides</div>
          </div>
        ) : (
          /* LIST VIEW */
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "60px 50px 1fr 100px 100px 120px",
                padding: "8px 12px",
                fontSize: 10,
                fontWeight: 700,
                opacity: 0.4,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span>#</span>
              <span>Sym</span>
              <span>Name</span>
              <span>Mass</span>
              <span>Category</span>
              <span>Phase</span>
            </div>
            {filtered.map((el) => {
              const colors = CAT_COLORS[el.categoryKey] || CAT_COLORS.U;
              return (
                <div
                  key={el.number}
                  onClick={() => setSelectedElement(el)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setSelectedElement(el);
                  }}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "60px 50px 1fr 100px 100px 120px",
                    padding: "10px 12px",
                    fontSize: 13,
                    borderBottom: "1px solid var(--border)",
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--card-bg)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <span style={{ opacity: 0.4, fontWeight: 500 }}>{el.number}</span>
                  <span style={{ fontWeight: 700, color: colors.accent }}>{el.symbol}</span>
                  <span style={{ fontWeight: 600 }}>{el.name}</span>
                  <span style={{ opacity: 0.6 }}>{el.mass} u</span>
                  <span style={{ fontSize: 11 }}>
                    <span
                      style={{
                        padding: "2px 7px",
                        borderRadius: 10,
                        background: colors.bg,
                        color: colors.accent,
                        fontSize: 10,
                        fontWeight: 600,
                      }}
                    >
                      {el.categoryKey}
                    </span>
                  </span>
                  <span style={{ opacity: 0.6 }}>{el.phase}</span>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Detail panel */}
      {selectedElement && <DetailPanel element={selectedElement} onClose={() => setSelectedElement(null)} compared={comparedElements.some((c) => c.number === selectedElement.number)} onToggleCompare={toggleCompare} />}

      {/* Compare panel */}
      {comparedElements.length > 0 && !selectedElement && <ComparePanel elements={comparedElements} onRemove={(el) => setComparedElements((prev) => prev.filter((e) => e.number !== el.number))} onClose={() => setComparedElements([])} />}
    </div>
  );
}
