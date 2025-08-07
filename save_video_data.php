<?php
header('Content-Type: application/json');

try {
    // Get JSON data from POST request
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input || !isset($input['participant']) || !isset($input['videoIndex']) || !isset($input['timeSpent'])) {
        throw new Exception("Missing required fields.");
    }

    $participant = $input['participant'];
    $videoIndex = $input['videoIndex'];
    $timeSpent = $input['timeSpent'];
    $timestamp = date('Y-m-d_H-i-s');

    // Set filename format and path (create "reports" folder if it doesn't exist)
    $folder = 'reports';
    if (!file_exists($folder)) {
        mkdir($folder, 0777, true);
    }

    $filename = "$folder/video_data_{$participant}.csv";
    $header = "ParticipantID,VideoIndex,TimeSpent(s),Timestamp\n";
    $row = "$participant,$videoIndex,$timeSpent,$timestamp\n";

    // Write header if file doesn't exist
    if (!file_exists($filename)) {
        file_put_contents($filename, $header);
    }

    // Append new row
    file_put_contents($filename, $row, FILE_APPEND);

    echo json_encode([
        'status' => 'success',
        'message' => 'Data saved successfully',
        'file' => $filename
    ]);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ]);
}
