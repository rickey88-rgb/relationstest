"use client";
import NpfTest from "../../npf-profil/NpfTest";
import { answerLabels, emptyAnswers, overallLevel, parseState, questions, STATE_VERSION, STORAGE_KEY } from "./model";

const test = { answerLabels, emptyAnswers, overallLevel, parseState, questions, version: STATE_VERSION, storageKey: STORAGE_KEY };
export default function Page() { return <NpfTest product="autism" test={test} />; }
