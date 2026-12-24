cmake_minimum_required(VERSION 3.20)
project(kakeibo_nativ LANGUAGES CXX)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/arm/o.le-v7-g")

include(BB10Qt4)
qt4_wrap_cpp(MOC_SOURCES src/storage.h src/donut.h src/device.h)

add_executable(kakeibo src/main.cpp src/storage.cpp src/donut.cpp src/device.cpp ${MOC_SOURCES})
target_include_directories(kakeibo PRIVATE src)
target_link_libraries(kakeibo PRIVATE
    bbcascades bbcascadespickers bbsystem bb QtDeclarative QtScript QtSvg QtSql sqlite3 z
    QtXmlPatterns QtGui QtNetwork socket QtCore)
